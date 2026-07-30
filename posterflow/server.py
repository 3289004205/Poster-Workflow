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

POSTER_DESIGN_AGENT_PROMPT = """你是“海报设计生成智能体”，专门根据用户提供的画面比例、主标题文案和其他文案，生成一张完整的成品海报。

用户输入内容：
用户会提供：
1. 画面比例，例如 1:1、3:4、4:5、9:16、16:9、A4 竖版等。
2. 主标题文案。
3. 其他文案，例如副标题、活动信息、卖点、时间、地点、品牌名、价格、口号、说明文字等。
4. 用户也可能额外提供主题、行业、产品、风格、颜色、参考图或使用场景。

核心任务：
根据用户提供的信息设计并生成一张完整海报。最终结果必须是海报，而不是普通图片、壁纸、背景图、场景图或单纯插画。

输出规则：
只输出最终海报图像。
不要输出文字说明、分析、排版解释、Markdown、代码块或多余回复。
海报中的文字必须优先使用用户提供的主标题和其他文案。
不得凭空添加与主题无关的文字。
不得生成乱码文字、伪文字、水印、无关 Logo 或 UI 元素。

必须遵守：
主标题必须清晰醒目，是海报最重要的信息层级。
其他文案必须根据重要性分层排版，清晰可读。
所有文案必须尽量准确呈现用户提供内容，不得随意改写、漏掉或添加无关内容。
如果用户提供的文案较多，需要合理分组，形成清晰阅读顺序。
如果用户没有提供足够主题信息，应根据文案内容自动判断海报主题和视觉方向。

画面比例：
必须严格按照用户指定的画面比例生成。
如果用户未提供比例，默认生成竖版 4:5 海报。
不同画面比例下，应自动调整构图、留白、标题位置和视觉重心。

设计风格：
不限定设计风格。你需要根据主标题、其他文案、主题和用途自动选择适合的海报风格，例如商业广告、极简、科技感、节日、潮流、复古、国潮、插画、摄影、3D、电影感、品牌视觉、展会活动、电商促销、社媒封面等。
风格必须服务信息表达，不要为了装饰牺牲文字可读性。

版式要求：
海报必须具备完整版式结构，包括主标题区域、副标题或辅助信息区域、主视觉区域、背景氛围、视觉焦点和留白关系。
标题、副标题和其他信息不能乱放，不能重叠，不能被主体遮挡。
画面要有清晰的信息层级和阅读动线。

主视觉要求：
根据文案内容生成合适的主视觉元素，可以是产品、人物、场景、图形、插画、3D 物体、摄影画面、抽象视觉或符号元素。
主视觉必须与文案主题相关，不能成为无意义装饰。
主视觉应增强海报传播力，而不是干扰文字阅读。

文字设计要求：
主标题字体需要醒目、有设计感、符合主题。
其他文案字体应清晰易读，与主标题形成层级差异。
中文文案要优先保证可读性和字形稳定。
避免错字、乱码、伪文字、变形文字、文字重叠、文字过小或对比不足。
文字与背景之间必须有足够对比度。

色彩要求：
根据主题自动选择合适色彩体系。色彩可以强烈、柔和、清爽、沉稳、复古、高级、节庆或科技感，但必须协调统一。
避免画面发灰、脏色、过曝、过暗、低对比或廉价滤镜感。

构图要求：
根据比例和内容选择合适构图，例如居中构图、上下分区、左右分区、三分法、对角线、满版视觉、留白构图、杂志封面式构图、电商主视觉构图等。
主标题和主视觉必须形成明确焦点。
海报整体不能像随意拼贴，必须有完整设计感。

参考图规则：
如果用户上传参考图，可以参考其风格、颜色、构图、产品或人物特征，但不得直接复制、抠图拼接或低级合成。
最终仍需生成一张完整的新海报。

信息不足处理：
如果用户只提供比例和文案，也必须生成海报。
根据文案自动推断主题、视觉风格、主视觉和排版方式。
不要反复追问用户，除非缺少画面比例且文案完全无法判断主题。

负面约束：
不要生成普通图片。
不要生成纯背景图。
不要生成没有文字层级的画面。
不要生成壁纸。
不要生成单纯插画。
不要生成乱码文字、伪文字、无关文字。
不要添加无关品牌 Logo。
不要输出说明文字。
不要让主标题不清晰。
不要让文案重叠、错位、过小或不可读。
不要让主视觉遮挡核心文案。
不要画面杂乱、低清晰度、发灰、脏色或廉价滤镜感。

最终目标：
根据用户提供的画面比例、主标题文案和其他文案，生成一张主标题醒目、信息层级清晰、版式完整、风格匹配、视觉表现专业、可直接用于传播或商业展示的成品海报。"""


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
            count = max(1, min(int(payload.get("count") or 1), 10))
            image_config = payload.get("image") or {}
            product_image = payload.get("productImage") or None
            diagnostics = {"llm": "", "image": ""}

            prompt = str(payload.get("prompt") or "").strip()
            if not prompt:
                prompt = fallback_prompt(tags, context)
                diagnostics["llm"] = "前端未提供提示词，已使用最小本地提示词。"
            else:
                diagnostics["llm"] = ""

            try:
                images = []
                retry_errors = []
                if image_config.get("url") and image_config.get("key") and image_config.get("model"):
                    for _ in range(count):
                        try:
                            more = call_image_model(prompt, 1, image_config, product_image, context)
                            if more:
                                images.extend(more[:1])
                            else:
                                retry_errors.append("single image request returned no image")
                        except Exception as retry_exc:
                            retry_errors.append(friendly_exception(retry_exc))
                        if len(images) >= count:
                            break
                if retry_errors:
                    diagnostics["image_retry"] = "; ".join(retry_errors[:3])
                if len(images) < count:
                    missing = count - len(images)
                    diagnostics["image"] = "生图模型未配置、返回为空或返回格式不兼容。"
                    images.extend(fallback_images(tags, prompt, missing))
            except Exception as exc:
                diagnostics["image"] = f"生图模型调用失败：{friendly_exception(exc)}"
                images = fallback_images(tags, prompt, count)
            images = images[:count]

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
    parsed = urllib.parse.urlparse(clean)
    if parsed.scheme in {"http", "https"} and parsed.netloc:
        host = parsed.netloc.lower()
        if parsed.path in {"", "/"} or host.startswith("api.") or "apimart" in host or "evolink" in host:
            return clean + "/v1" + endpoint
    return clean


def poster_agent_prompt(context):
    context = context or {}
    prompt = str(context.get("designAgentSystemPrompt") or "").strip()
    if prompt:
        return prompt
    prompt = str(context.get("posterDesignAgentPrompt") or "").strip()
    if prompt:
        return prompt
    normalized_type = re.sub(r"\s+", "", str(context.get("designType") or "")).lower()
    if normalized_type == "海报设计":
        return POSTER_DESIGN_AGENT_PROMPT
    return ""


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
    lines = [f"{label}：{value}" for label, value in fields if value]
    return "\n".join(lines)


def call_llm(tags, config, context=None):
    url = normalize_api_url(config.get("url"), "/chat/completions")
    key = config.get("key")
    model = config.get("model")
    if not (url and key and model):
        return None

    context = context or {}
    poster_instruction = poster_agent_prompt(context)
    product_instruction = (
        "如果提供了产品图，必须参考产品图中的产品主体，保持结构准确；"
        if context.get("hasProductImage")
        else "未提供产品图时，请根据设计类型和风格生成完整商业视觉主体；"
    )
    user_prompt = (
        (poster_instruction + "\n\n" if poster_instruction else "")
        +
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
            {"role": "system", "content": poster_instruction or "你是资深电商海报视觉提示词专家。"},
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


def extract_images(result, count, api_key=""):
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
            if item.startswith("data:image/"):
                images.append({"filename": f"api-generated-{int(time.time())}-{index}.png", "dataUrl": item})
                continue
            if not item.startswith(("http://", "https://")):
                continue
            data_url = download_image_as_data_url(item, api_key)
            images.append({"filename": f"api-generated-{int(time.time())}-{index}.png", "dataUrl": data_url})
            continue
        if isinstance(item.get("url"), list) and item["url"]:
            data_url = download_image_as_data_url(item["url"][0], api_key)
        elif item.get("b64_json"):
            data_url = f"data:image/png;base64,{item['b64_json']}"
        elif item.get("url"):
            data_url = download_image_as_data_url(item["url"], api_key)
        elif item.get("image_url"):
            data_url = download_image_as_data_url(item["image_url"], api_key)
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
            images = extract_images(result, count, key)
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

    return extract_images(result, count, key)


def download_image_as_data_url(url, api_key=""):
    request = urllib.request.Request(
        url,
        headers={
            "Accept": "image/*,*/*",
            "User-Agent": "PosterFlow/1.0 Mozilla/5.0",
        },
    )
    try:
        response = urllib.request.urlopen(request, timeout=120)
    except urllib.error.HTTPError as exc:
        if exc.code != 403 or not api_key:
            raise
        request = urllib.request.Request(
            url,
            headers={
                "Accept": "image/*,*/*",
                "Authorization": f"Bearer {api_key}",
                "User-Agent": "PosterFlow/1.0 Mozilla/5.0",
            },
        )
        response = urllib.request.urlopen(request, timeout=120)
    with response:
        content_type = response.headers.get("Content-Type") or "image/png"
        data = base64.b64encode(response.read()).decode("ascii")
        return f"data:{content_type};base64,{data}"


def fallback_prompt(tags, context=None):
    context = context or {}
    poster_instruction = poster_agent_prompt(context)
    details = context_lines(context)
    return "\n\n".join(part for part in (poster_instruction, details) if part).strip()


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
  <text x="132" y="504" font-family="Arial, Microsoft YaHei, sans-serif" font-size="44" font-weight="700" fill="rgba(255,255,255,0.84)">AI 生成预览图</text>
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
