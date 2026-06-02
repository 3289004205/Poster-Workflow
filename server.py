from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import base64
import json
import re
import ssl
import sys
import time
import uuid
import urllib.parse
import urllib.error
import urllib.request


ROOT = Path(__file__).resolve().parent
OUTPUT_DIR = Path("E:/生图暂存")


class PosterFlowHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_POST(self):
        if self.path == "/save-generated-images":
            self.save_generated_images()
            return
        if self.path == "/generate-from-tags":
            self.generate_from_tags()
            return
        self.send_error(404)

    def do_GET(self):
        if self.path == "/health":
            self.send_json({"ok": True, "version": "apimart-error-normalizer-20260601"})
            return
        super().do_GET()

    def read_json(self):
        length = int(self.headers.get("Content-Length", "0"))
        body = self.rfile.read(length)
        return json.loads(body.decode("utf-8"))

    def save_generated_images(self):
        try:
            payload = self.read_json()
            files = save_images(payload.get("images", []))
            self.send_json({"ok": True, "directory": str(OUTPUT_DIR), "files": files})
        except Exception as exc:
            self.send_json({"ok": False, "error": str(exc)}, status=500)

    def generate_from_tags(self):
        try:
            payload = self.read_json()
            tags = payload.get("tags") or []
            context = payload.get("context") or {}
            count = max(1, min(int(payload.get("count") or 1), 8))
            llm_config = payload.get("llm") or {}
            image_config = payload.get("image") or {}
            product_image = payload.get("productImage") or None
            diagnostics = {"llm": "", "image": ""}

            try:
                prompt = call_llm(tags, llm_config, context)
                if not prompt:
                    diagnostics["llm"] = "大语言模型未配置或返回内容为空。"
                    prompt = fallback_prompt(tags, context)
            except Exception as exc:
                diagnostics["llm"] = f"大语言模型调用失败：{friendly_exception(exc)}"
                prompt = fallback_prompt(tags, context)

            try:
                images = call_image_model(prompt, count, image_config, product_image, context)
                if not images:
                    diagnostics["image"] = "生图模型未配置、返回为空或返回格式不兼容。"
                    images = fallback_images(tags, prompt, count)
            except Exception as exc:
                diagnostics["image"] = f"生图模型调用失败：{friendly_exception(exc)}"
                images = fallback_images(tags, prompt, count)

            files = []
            try:
                files = save_images([{**image, "prompt": prompt} for image in images])
            except Exception as exc:
                diagnostics["save"] = f"保存图片失败：{friendly_exception(exc)}"
            used_fallback = any(image.get("source") == "fallback" for image in images)

            self.send_json({
                "ok": True,
                "directory": str(OUTPUT_DIR),
                "prompt": prompt,
                "images": images,
                "files": files,
                "usedFallback": used_fallback,
                "diagnostics": diagnostics,
            })
        except Exception as exc:
            self.send_json({"ok": False, "error": str(exc)}, status=500)

    def send_json(self, payload, status=200):
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def save_images(images):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    saved = []
    for item in images:
        filename = sanitize_filename(item.get("filename") or "generated.svg")
        output_path = OUTPUT_DIR / filename
        output_path.write_bytes(decode_data_url(item.get("dataUrl") or ""))
        saved.append(str(output_path))
        prompt = item.get("prompt")
        if prompt:
            output_path.with_suffix(".txt").write_text(prompt, encoding="utf-8")
    return saved


def post_json(url, api_key, payload, timeout=90):
    if not url or not api_key:
        return None
    request = urllib.request.Request(
        url,
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Authorization": f"Bearer {api_key}",
            "User-Agent": "PosterFlow/1.0 Mozilla/5.0",
        },
        method="POST",
    )
    return request_json_with_retry(request, timeout=timeout)


def get_json(url, api_key, timeout=90):
    if not url or not api_key:
        return None
    request = urllib.request.Request(
        url,
        headers={
            "Accept": "application/json",
            "Authorization": f"Bearer {api_key}",
            "User-Agent": "PosterFlow/1.0 Mozilla/5.0",
        },
        method="GET",
    )
    return request_json_with_retry(request, timeout=timeout)


def request_json_with_retry(request, timeout=90, attempts=3):
    last_error = None
    for attempt in range(attempts):
        try:
            with urllib.request.urlopen(request, timeout=timeout) as response:
                return read_json_response(response)
        except urllib.error.HTTPError as exc:
            body = exc.read().decode("utf-8", errors="replace")
            if is_retryable_apimart_error(exc.code, body) and attempt < attempts - 1:
                time.sleep(2 * (attempt + 1))
                continue
            if exc.code == 403 and "1010" in body:
                raise RuntimeError(
                    "HTTP 403 / 1010：API 服务的网关或 Cloudflare 风控拒绝了本地服务请求。"
                    "请确认 API 地址是纯接口地址，不是网页地址；如果地址正确，需要在 API 服务商后台放行本机网络或更换不带此风控的接口域名。"
                ) from exc
            raise RuntimeError(format_http_error(exc.code, body)) from exc
        except urllib.error.URLError as exc:
            last_error = exc
            if is_retryable_ssl_error(exc) and attempt < attempts - 1:
                time.sleep(1.2 * (attempt + 1))
                continue
            raise RuntimeError(format_network_error(exc)) from exc
        except ssl.SSLError as exc:
            last_error = exc
            if is_retryable_ssl_error(exc) and attempt < attempts - 1:
                time.sleep(1.2 * (attempt + 1))
                continue
            raise RuntimeError(format_network_error(exc)) from exc
    raise RuntimeError(format_network_error(last_error))


def is_retryable_ssl_error(exc):
    reason = getattr(exc, "reason", exc)
    message = str(reason)
    return isinstance(reason, ssl.SSLError) or "UNEXPECTED_EOF_WHILE_READING" in message or "EOF occurred" in message


def format_network_error(exc):
    message = str(getattr(exc, "reason", exc))
    if "UNEXPECTED_EOF_WHILE_READING" in message or "EOF occurred" in message:
        return "网络 TLS 连接被 API 服务端提前断开。已自动重试仍失败，请稍后重试，或检查 APIMart 当前接口域名/网络是否稳定。"
    return f"网络连接失败：{message}"


def friendly_exception(exc):
    message = str(exc)
    if "UNEXPECTED_EOF_WHILE_READING" in message or "EOF occurred" in message:
        return "APIMart 的 HTTPS/TLS 连接被服务端提前断开。已自动重试仍失败，请稍后重试，或在 API 调用页换用 APIMart 提供的其他可用域名/模型。"
    if "Expecting value: line 1 column 1" in message:
        return "API 返回了空内容或非 JSON 内容，通常是接口地址不匹配、网关临时错误页、或模型服务异常。请确认 API 地址是接口地址，并稍后重试。"
    return message


def apimart_error_code(body):
    try:
        parsed = json.loads(body)
        error = parsed.get("error") or parsed
        return error.get("code") or ""
    except Exception:
        return ""


def is_retryable_apimart_error(status, body):
    code = apimart_error_code(body)
    return status in {500, 503} and code in {"get_channel_failed", "model_not_found"}


def read_json_response(response):
    raw = response.read()
    text = raw.decode("utf-8", errors="replace").strip()
    if not text:
        raise RuntimeError("接口返回为空，请检查 API 地址是否指向正确的接口端点。")
    try:
        return json.loads(text)
    except json.JSONDecodeError as exc:
        preview = re.sub(r"\s+", " ", text[:240])
        raise RuntimeError(f"接口返回不是 JSON，可能填入了网页地址、网关错误页或模型服务临时异常。返回预览：{preview}") from exc


def format_http_error(status, body):
    detail = ""
    try:
        parsed = json.loads(body)
        error = parsed.get("error") or parsed
        code = error.get("code") or ""
        message = error.get("message") or ""
        if code == "get_channel_failed":
            detail = f"APIMart 当前没有拿到可用生成通道：{message}。已自动重试仍失败，请稍后重试，或在 APIMart 后台确认该模型通道是否可用。"
        elif status == 503 and code == "model_not_found":
            detail = f"模型当前不可用或模型名称不被该接口支持：{message}。请在 API 调用页更换可用的生图模型名称，或稍后重试。"
        elif code or message:
            detail = f"{code} {message}".strip()
    except Exception:
        pass
    if not detail:
        detail = body[:500]
    return f"HTTP {status}: {detail}"


def post_multipart(url, api_key, fields, files, timeout=150):
    if not url or not api_key:
        return None
    boundary = f"----PosterFlow{uuid.uuid4().hex}"
    body = bytearray()

    for name, value in fields.items():
        if value is None:
            continue
        body.extend(f"--{boundary}\r\n".encode("utf-8"))
        body.extend(f'Content-Disposition: form-data; name="{name}"\r\n\r\n'.encode("utf-8"))
        body.extend(str(value).encode("utf-8"))
        body.extend(b"\r\n")

    for name, file_info in files.items():
        filename = file_info.get("filename") or "product.png"
        content_type = file_info.get("contentType") or "image/png"
        data = file_info.get("data") or b""
        body.extend(f"--{boundary}\r\n".encode("utf-8"))
        body.extend(
            f'Content-Disposition: form-data; name="{name}"; filename="{filename}"\r\n'.encode("utf-8")
        )
        body.extend(f"Content-Type: {content_type}\r\n\r\n".encode("utf-8"))
        body.extend(data)
        body.extend(b"\r\n")

    body.extend(f"--{boundary}--\r\n".encode("utf-8"))
    request = urllib.request.Request(
        url,
        data=bytes(body),
        headers={
            "Content-Type": f"multipart/form-data; boundary={boundary}",
            "Accept": "application/json",
            "Authorization": f"Bearer {api_key}",
            "User-Agent": "PosterFlow/1.0 Mozilla/5.0",
        },
        method="POST",
    )
    return request_json_with_retry(request, timeout=timeout)


def normalize_api_url(url, endpoint):
    if not url:
        return ""
    clean = url.rstrip("/")
    if "api.apimart.ai/v1/chat/completions" in clean and endpoint == "/chat/completions":
        return clean.replace("api.apimart.ai/v1/chat/completions", "api.apimart.ai/api/v1/chat/completions")
    if clean.endswith(endpoint):
        return clean
    if clean.endswith("/v1"):
        return clean + endpoint
    if clean.endswith("/api/v1"):
        return clean + endpoint
    return clean


def context_lines(context):
    fields = [
        ("产品图", context.get("productImageName")),
        ("设计类型", context.get("designType")),
        ("设计风格", context.get("designStyle")),
        ("设计风格提示词", context.get("designStylePrompt")),
        ("图像比例", context.get("imageRatio")),
        ("主标题文案", context.get("mainCopy")),
        ("其他文案", context.get("extraCopy")),
    ]
    supplements = context.get("supplements") or []
    lines = [f"{label}：{value}" for label, value in fields if value]
    if supplements:
        lines.append(f"补充要求：{'、'.join(supplements)}")
    return "\n".join(lines)


def call_llm(tags, config, context=None):
    url = normalize_api_url(config.get("url"), "/chat/completions")
    key = config.get("key")
    model = config.get("model")
    if not (url and key and model):
        return None

    context = context or {}
    product_instruction = (
        "如果提供了产品图，必须参考产品图中的产品主体，保持结构准确；"
        if context.get("hasProductImage")
        else "未提供产品图时，请根据设计类型和风格生成完整商业视觉主体；"
    )
    user_prompt = (
        "请根据以下信息生成一段约300字的中文商业生图提示词。"
        f"提示词用于调用生图模型生成最终设计图，{product_instruction}"
        "必须包含视觉风格、构图、光影、色彩、字体氛围、文案层级、画面比例和商业质感；"
        "不要解释，不要分点，只输出提示词正文。\n"
        f"标签：{'、'.join(tags)}\n"
        f"{context_lines(context)}"
    )
    result = post_json(url, key, {
        "model": model,
        "stream": False,
        "messages": [
            {"role": "system", "content": "你是资深电商海报视觉提示词专家。"},
            {"role": "user", "content": user_prompt},
        ],
        "temperature": 0.7,
    })
    try:
        result_data = result.get("data") if isinstance(result, dict) and isinstance(result.get("data"), dict) else result
        return result_data["choices"][0]["message"]["content"].strip()
    except Exception:
        return None


def parse_data_url(data_url):
    match = re.match(r"^data:([^;]+);base64,(.+)$", data_url or "", re.S)
    if not match:
        return None
    return {
        "contentType": match.group(1),
        "data": base64.b64decode(match.group(2)),
    }


def extract_images(result, count):
    images = []
    data = (result or {}).get("data", [])
    if isinstance(data, dict):
        result_data = data.get("result")
        if isinstance(result_data, dict):
            data = result_data.get("images") or []
        else:
            data = data.get("images") or data.get("image_urls") or []
    for index, item in enumerate(data[:count], start=1):
        if isinstance(item, str):
            data_url = download_image_as_data_url(item)
            images.append({"filename": f"api-generated-{int(time.time())}-{index}.png", "dataUrl": data_url})
            continue
        if isinstance(item.get("url"), list) and item["url"]:
            data_url = download_image_as_data_url(item["url"][0])
        elif item.get("b64_json"):
            data_url = f"data:image/png;base64,{item['b64_json']}"
        elif item.get("url"):
            data_url = download_image_as_data_url(item["url"])
        elif item.get("image_url"):
            data_url = download_image_as_data_url(item["image_url"])
        else:
            continue
        images.append({"filename": f"api-generated-{int(time.time())}-{index}.png", "dataUrl": data_url})
    return images


def ratio_to_size(image_ratio):
    if not image_ratio:
        return "1:1"
    return str(image_ratio).strip()


def apimart_task_id(result):
    data = (result or {}).get("data")
    if isinstance(data, list) and data:
        first = data[0] or {}
        return first.get("task_id") or first.get("id")
    if isinstance(data, dict):
        return data.get("task_id") or data.get("id")
    return None


def poll_apimart_task(task_id, config, count):
    base = (config.get("url") or "").split("/v1/")[0].rstrip("/")
    if not base:
        return []
    url = f"{base}/v1/tasks/{task_id}"
    key = config.get("key")
    last_result = None
    for index in range(20):
        time.sleep(10 if index == 0 else 4)
        result = get_json(url, key, timeout=90)
        last_result = result
        data = (result or {}).get("data") or {}
        status = str(data.get("status") or data.get("state") or "").lower()
        if status in {"completed", "succeeded", "success", "finished"}:
            images = extract_images(result, count)
            if images:
                return images
        if status in {"failed", "error", "cancelled", "canceled"}:
            raise RuntimeError(f"生图任务失败：{json.dumps(data, ensure_ascii=False)[:500]}")
    raise RuntimeError(f"生图任务超时，最后返回：{json.dumps(last_result, ensure_ascii=False)[:500]}")


def call_image_model(prompt, count, config, product_image=None, context=None):
    url = normalize_api_url(config.get("url"), "/images/generations")
    key = config.get("key")
    model = config.get("model")
    if not (url and key and model):
        return []

    payload = {
        "model": model,
        "prompt": prompt,
        "n": count,
        "size": ratio_to_size((context or {}).get("imageRatio")),
        "resolution": "1k",
    }
    if product_image and product_image.get("dataUrl"):
        payload["image_urls"] = [product_image["dataUrl"]]

    result = post_json(url, key, payload, timeout=150)
    task_id = apimart_task_id(result)
    if task_id:
        return poll_apimart_task(task_id, config, count)

    return extract_images(result, count)


def download_image_as_data_url(url):
    with urllib.request.urlopen(url, timeout=120) as response:
        content_type = response.headers.get("Content-Type") or "image/png"
        data = base64.b64encode(response.read()).decode("ascii")
        return f"data:{content_type};base64,{data}"


def fallback_prompt(tags, context=None):
    context = context or {}
    details = context_lines(context)
    product_text = (
        "画面应参考已上传产品图中的产品主体，保持产品结构准确，"
        if context.get("hasProductImage")
        else "画面需根据设计类型建立清晰主体，"
    )
    return (
        f"根据标签「{'、'.join(tags)}」和以下信息生成一张高完成度商业设计图：{details}。{product_text}具备强烈的商业视觉冲击力和清晰的信息承载空间。"
        "整体构图采用主标题强聚焦、主体居中或黄金分割布局，预留清晰中文文案区域。"
        "色彩根据标签形成统一视觉系统，光影具有商业摄影质感，背景层次干净但不空洞，包含电商活动氛围、速度感、材质反光和高级排版秩序。"
        "画面中需要有明确的视觉动线，引导用户从主标题看到产品，再看到促销权益；可加入光束、几何切片、速度线、材质纹理、活动角标等元素，但整体保持干净专业。"
        "字体氛围要有力量感和电商促销识别度，主标题醒目，副标题和利益点层级清楚。"
        "最终效果应像成熟品牌的活动主视觉或完整商业设计成图。"
    )


def fallback_images(tags, prompt, count):
    images = []
    seed = sum(ord(char) for char in "".join(tags + [prompt]))
    for index in range(1, count + 1):
        hue = (seed + index * 37) % 360
        title = escape_xml(" · ".join(tags[:4]))
        svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop stop-color="hsl({hue} 92% 18%)"/><stop offset="0.54" stop-color="hsl({(hue + 42) % 360} 88% 48%)"/><stop offset="1" stop-color="hsl({(hue + 88) % 360} 92% 62%)"/>
  </linearGradient></defs>
  <rect width="1200" height="900" fill="url(#bg)"/>
  <circle cx="980" cy="164" r="178" fill="rgba(255,255,255,0.16)"/>
  <circle cx="168" cy="760" r="240" fill="rgba(0,0,0,0.18)"/>
  <rect x="92" y="118" width="1016" height="664" rx="42" fill="rgba(255,255,255,0.13)" stroke="rgba(255,255,255,0.26)"/>
  <text x="132" y="222" font-family="Arial, Microsoft YaHei, sans-serif" font-size="38" font-weight="700" fill="white" opacity="0.86">AI STYLE {index:02d}</text>
  <text x="132" y="405" font-family="Arial, Microsoft YaHei, sans-serif" font-size="80" font-weight="900" fill="white">{title}</text>
  <text x="132" y="504" font-family="Arial, Microsoft YaHei, sans-serif" font-size="44" font-weight="700" fill="rgba(255,255,255,0.84)">商业海报风格参考图</text>
</svg>'''
        images.append({
            "filename": f"fallback-generated-{int(time.time())}-{index}.svg",
            "dataUrl": "data:image/svg+xml;charset=utf-8," + urllib.parse.quote(svg),
            "source": "fallback",
        })
    return images


def sanitize_filename(filename):
    decoded = urllib.parse.unquote(filename)
    safe = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "_", decoded).strip()
    return safe or "generated.svg"


def decode_data_url(data_url):
    if "," not in data_url:
        raise ValueError("invalid data url")
    header, encoded = data_url.split(",", 1)
    if ";base64" in header:
        return base64.b64decode(encoded)
    return urllib.parse.unquote_to_bytes(encoded)


def escape_xml(text):
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5178
    server = ThreadingHTTPServer(("localhost", port), PosterFlowHandler)
    print(f"PosterFlow running at http://localhost:{port}/index.html")
    print(f"Generated images will be saved to {OUTPUT_DIR}")
    server.serve_forever()
