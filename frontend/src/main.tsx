import {
  ChangeEvent,
  FormEvent,
  ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import {
  ArrowDown,
  Download,
  History,
  ImagePlus,
  LoaderCircle,
  Send,
  Settings2,
  Sparkles,
  Trash2,
  Upload,
  X
} from "lucide-react";
import { AnimatePresence } from "framer-motion";
import React from "react";
import ReactDOM from "react-dom/client";
import GlassSurface from "./GlassSurface";
import LoadingScreen from "./LoadingScreen";
import SpecularButton from "./SpecularButton";
import "./index.css";

const VIDEO_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260217_030345_246c0224-10a4-422c-b324-070b7c0eceda.mp4";
const HISTORY_KEY = "posterflow-generation-history";
const API_KEY = "posterflow-api";
const DESIGN_TYPES = [
  "海报设计",
  "LOGO设计",
  "字体设计",
  "IP形象设计",
  "包装设计",
  "商业插画设计",
  "网页设计",
  "活动主图",
  "三维海报",
  "室内设计",
  "景观设计",
  "工业产品设计",
  "服装设计"
];
const RATIOS = [
  "1:1",
  "16:9",
  "9:16",
  "3:4",
  "4:3",
  "3:2",
  "2:3",
  "9:21",
  "21:9",
  "1:2",
  "2:1",
  "1:4",
  "4:1",
  "8:1",
  "1:8"
];
type AnimatedTextProps = {
  children: string;
  className?: string;
  as?: "h1" | "h2" | "p";
};

type ApiConfig = {
  llm: { url: string; key: string; model: string };
  image: { url: string; key: string; model: string };
};

type GeneratedImage = {
  id: string;
  image: string;
  url: string;
  prompt: string;
  title: string;
  styleName: string;
  createdAt: number;
};

type ApiImage = {
  url?: string;
  image?: string;
  dataUrl?: string;
  prompt?: string;
  filename?: string;
  referenceName?: string;
};

const emptyApiConfig: ApiConfig = {
  llm: { url: "", key: "", model: "" },
  image: { url: "", key: "", model: "" }
};

function AnimatedText({
  children,
  className = "",
  as: Component = "p"
}: AnimatedTextProps) {
  const words = children.split(" ");
  return (
    <Component className={className} aria-label={children}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          aria-hidden="true"
          className="animate-fadeUp inline-block opacity-0"
          style={{
            animationDelay: `${index * 0.1}s`,
            animationFillMode: "forwards"
          }}
        >
          {word}
          {index < words.length - 1 ? "\u00a0" : ""}
        </span>
      ))}
    </Component>
  );
}

function readStoredApi(): ApiConfig {
  try {
    const value = JSON.parse(localStorage.getItem(API_KEY) || "{}");
    return {
      llm: { ...emptyApiConfig.llm, ...(value.llm || {}) },
      image: { ...emptyApiConfig.image, ...(value.image || {}) }
    };
  } catch {
    return emptyApiConfig;
  }
}

function readHistory(): GeneratedImage[] {
  try {
    const value = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(value) ? value.filter((item) => item?.image).slice(0, 80) : [];
  } catch {
    return [];
  }
}

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("产品图读取失败"));
    reader.readAsDataURL(file);
  });
}

function imageSource(item?: ApiImage) {
  return item?.url || item?.image || item?.dataUrl || "";
}

function Navigation({
  onHistory,
  onSettings
}: {
  onHistory: () => void;
  onSettings: () => void;
}) {
  return (
    <nav className="absolute inset-x-0 top-0 z-30 flex items-center justify-between bg-transparent px-6 py-5 md:px-12 lg:px-20">
      <a href="#" className="brand-logo-link" aria-label="Nomi 首页">
        <img src="/static/landing/nomi-logo.png" alt="Nomi" className="brand-logo" />
      </a>
      <div className="hidden items-center gap-7 md:flex">
        <SpecularButton
          size="sm"
          radius={12}
          tint="#ffffff"
          tintOpacity={0.025}
          textColor="#ffffff"
          lineColor="#ffffff"
          baseColor="#64748b"
          intensity={0.9}
          thickness={1}
          proximity={180}
          className="topbar-specular"
          onClick={() => document.querySelector("#generator")?.scrollIntoView({ behavior: "smooth" })}
        >
          预设生成
        </SpecularButton>
        <SpecularButton
          size="sm"
          radius={12}
          tint="#ffffff"
          tintOpacity={0.025}
          textColor="#ffffff"
          lineColor="#ffffff"
          baseColor="#64748b"
          intensity={0.9}
          thickness={1}
          proximity={180}
          className="topbar-specular"
          onClick={onHistory}
        >
          生成记录
        </SpecularButton>
        <SpecularButton
          size="sm"
          radius={12}
          tint="#ffffff"
          tintOpacity={0.025}
          textColor="#ffffff"
          lineColor="#ffffff"
          baseColor="#64748b"
          intensity={0.9}
          thickness={1}
          proximity={180}
          className="topbar-specular"
          onClick={() => document.querySelector("#results")?.scrollIntoView({ behavior: "smooth" })}
        >
          生成结果
        </SpecularButton>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={onHistory} className="nav-icon-button md:hidden" aria-label="生成记录">
          <History size={18} />
        </button>
        <SpecularButton
          size="sm"
          radius={12}
          tint="#1f2937"
          tintOpacity={1}
          textColor="#ffffff"
          lineColor="#ffffff"
          baseColor="#111827"
          intensity={1.15}
          thickness={1.15}
          proximity={220}
          className="topbar-specular topbar-specular--primary"
          onClick={onSettings}
        >
          <Settings2 size={17} />
          <span className="hidden sm:inline">API 设置</span>
        </SpecularButton>
      </div>
    </nav>
  );
}

function FieldShell({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <GlassSurface
      width="100%"
      height={52}
      borderRadius={14}
      backgroundOpacity={0.08}
      saturation={1.45}
      distortionScale={-110}
      redOffset={0}
      greenOffset={7}
      blueOffset={14}
      className="field-glass"
    >
      <div className="field-shell">
        {icon ? <span className="text-white/65">{icon}</span> : null}
        {children}
      </div>
    </GlassSurface>
  );
}

function GeneratorPanel({
  api,
  onGenerated
}: {
  api: ApiConfig;
  onGenerated: (items: GeneratedImage[], status: string) => void;
}) {
  const [designType, setDesignType] = useState("");
  const [ratio, setRatio] = useState("");
  const [title, setTitle] = useState("");
  const [copy, setCopy] = useState("");
  const [product, setProduct] = useState<{ name: string; dataUrl: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(
    "选择设计类型和图像比例，系统会随机抽取 10 张对应素材作为参考图。"
  );
  const fileInput = useRef<HTMLInputElement>(null);

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setProduct({ name: file.name, dataUrl: await fileToDataUrl(file) });
      setStatus(`已选择产品图：${file.name}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "产品图读取失败");
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!designType || !ratio) {
      setStatus(`请先选择${!designType ? "设计类型" : "图像比例"}。`);
      return;
    }

    setBusy(true);
    setStatus("正在抽取参考图并使用大语言模型增强提示词，随后将提交 10 个生图任务...");

    try {
      const response = await fetch("/generate-from-tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tags: [designType, ratio],
          count: 10,
          context: {
            designType,
            imageRatio: ratio,
            mainCopy: title.trim(),
            extraCopy: copy.trim(),
            hasProductImage: Boolean(product),
            productImageName: product?.name || ""
          },
          productImage: product,
          llm: api.llm,
          image: api.image
        })
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || "生成请求失败");

      const now = Date.now();
      const items = (result.images || []).map((item: ApiImage, index: number) => ({
        id: `history-${now}-${index + 1}`,
        image: imageSource(item),
        url: item.url || imageSource(item),
        prompt: item.prompt || result.prompt || "",
        title: `${designType} · 参考图 ${index + 1}`,
        styleName: item.referenceName || `参考图 ${index + 1}`,
        createdAt: now
      }));
      if (!items.length) throw new Error("接口未返回可显示的图片");

      const diagnostics = result.diagnostics || {};
      const warning = [diagnostics.image, diagnostics.image_retry, diagnostics.save]
        .filter(Boolean)
        .join(" ");
      const message = result.usedFallback
        ? `已生成 ${items.length} 张图片，其中部分使用本地模拟图。${warning}`
        : `已完成 ${items.length} 个参考图生图任务，并保存到 ${result.directory || "本地输出目录"}。${warning}`;
      onGenerated(items, message);
      setStatus(message);
      window.setTimeout(
        () => document.querySelector("#results")?.scrollIntoView({ behavior: "smooth" }),
        120
      );
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "生成失败，请检查 API 配置。");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      id="generator"
      onSubmit={submit}
      className="mx-auto w-full max-w-5xl"
    >
      <GlassSurface
        width="100%"
        height="auto"
        borderRadius={24}
        backgroundOpacity={0.12}
        saturation={1.65}
        distortionScale={-145}
        greenOffset={9}
        blueOffset={18}
        className="generator-panel-glass"
      >
        <div className="generator-panel-content">
          <div className="grid gap-3 md:grid-cols-[1fr_1fr]">
            <FieldShell icon={<Sparkles size={17} />}>
              <select value={designType} onChange={(event) => setDesignType(event.target.value)}>
                <option value="">选择设计类型</option>
                {DESIGN_TYPES.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </FieldShell>
            <FieldShell icon={<ImagePlus size={17} />}>
              <select value={ratio} onChange={(event) => setRatio(event.target.value)}>
                <option value="">选择图像比例</option>
                {RATIOS.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </FieldShell>
            <FieldShell>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="输入主标题或核心内容"
              />
            </FieldShell>
            <FieldShell>
              <input
                value={copy}
                onChange={(event) => setCopy(event.target.value)}
                placeholder="输入其他文案与具体要求"
              />
            </FieldShell>
          </div>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleUpload}
            />
            <GlassSurface
              width="fit-content"
              height={44}
              borderRadius={22}
              backgroundOpacity={0.12}
              distortionScale={-85}
              greenOffset={6}
              blueOffset={12}
              className="action-control-glass"
            >
              <button type="button" className="action-pill" onClick={() => fileInput.current?.click()}>
                <Upload size={16} />
                <span>{product ? product.name : "上传产品图"}</span>
              </button>
            </GlassSurface>
            {product ? (
              <GlassSurface
                width={44}
                height={44}
                borderRadius={22}
                backgroundOpacity={0.12}
                distortionScale={-85}
                greenOffset={6}
                blueOffset={12}
                className="action-control-glass"
              >
                <button
                  type="button"
                  aria-label="移除产品图"
                  className="action-icon"
                  onClick={() => {
                    setProduct(null);
                    if (fileInput.current) fileInput.current.value = "";
                  }}
                >
                  <X size={16} />
                </button>
              </GlassSurface>
            ) : null}
            <p className="min-w-0 flex-1 text-left text-xs leading-relaxed text-white/65 sm:pl-2">
              {status}
            </p>
            <GlassSurface
              width="fit-content"
              height={46}
              borderRadius={12}
              backgroundOpacity={0.3}
              brightness={78}
              distortionScale={-92}
              greenOffset={7}
              blueOffset={14}
              className="action-control-glass action-control-glass--primary"
            >
              <button type="submit" disabled={busy} className="generate-button">
                {busy ? <LoaderCircle className="animate-spin" size={18} /> : <Send size={18} />}
                <span>{busy ? "生成中" : "生成 10 张"}</span>
              </button>
            </GlassSurface>
          </div>
        </div>
      </GlassSurface>
    </form>
  );
}

function Results({
  items,
  status,
  onPreview
}: {
  items: GeneratedImage[];
  status: string;
  onPreview: (item: GeneratedImage) => void;
}) {
  return (
    <section id="results" className="bg-black px-6 py-20 text-white md:px-12 md:py-28 lg:px-20">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <AnimatedText
              as="h2"
              className="display-heading text-3xl font-normal leading-[0.98] sm:text-4xl md:text-5xl lg:text-6xl"
            >
              Ten directions, one creative brief
            </AnimatedText>
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-gray-300">{status}</p>
          </div>
          <a href="#generator" className="return-button">
            再次生成
            <ArrowDown className="rotate-180" size={17} />
          </a>
        </div>
        {items.length ? (
          <div className="result-grid mt-12">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                className="result-card"
                onClick={() => onPreview(item)}
              >
                <img src={item.image} alt={item.title} />
                <span>
                  <strong>{item.styleName}</strong>
                  <small>查看图片与提示词</small>
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="empty-results mt-12">
            <ImagePlus size={30} />
            <span>完成生成后，10 张分别参考不同素材的图片会显示在这里。</span>
          </div>
        )}
      </div>
    </section>
  );
}

function HistoryDrawer({
  open,
  items,
  onClose,
  onClear,
  onPreview
}: {
  open: boolean;
  items: GeneratedImage[];
  onClose: () => void;
  onClear: () => void;
  onPreview: (item: GeneratedImage) => void;
}) {
  if (!open) return null;
  return (
    <div className="modal-layer" role="dialog" aria-modal="true" aria-label="生成记录">
      <button className="modal-backdrop" onClick={onClose} aria-label="关闭生成记录" />
      <section className="history-drawer">
        <header>
          <div>
            <span>Generation archive</span>
            <h2>生成记录</h2>
          </div>
          <div className="flex gap-2">
            {items.length ? (
              <button className="modal-icon" onClick={onClear} aria-label="清空记录">
                <Trash2 size={18} />
              </button>
            ) : null}
            <button className="modal-icon" onClick={onClose} aria-label="关闭">
              <X size={20} />
            </button>
          </div>
        </header>
        <div className="history-list">
          {items.length ? (
            items.map((item) => (
              <button key={item.id} onClick={() => onPreview(item)}>
                <img src={item.image} alt={item.title} />
                <span>
                  <strong>{item.title}</strong>
                  <small>{new Date(item.createdAt).toLocaleString("zh-CN")}</small>
                </span>
              </button>
            ))
          ) : (
            <div className="drawer-empty">暂无生成记录</div>
          )}
        </div>
      </section>
    </div>
  );
}

function SettingsModal({
  open,
  value,
  onClose,
  onSave
}: {
  open: boolean;
  value: ApiConfig;
  onClose: () => void;
  onSave: (value: ApiConfig) => void;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value, open]);
  if (!open) return null;

  const update = (group: "llm" | "image", field: "url" | "key" | "model", next: string) =>
    setDraft((current) => ({
      ...current,
      [group]: { ...current[group], [field]: next }
    }));

  return (
    <div className="modal-layer" role="dialog" aria-modal="true" aria-label="API 设置">
      <button className="modal-backdrop" onClick={onClose} aria-label="关闭 API 设置" />
      <form
        className="settings-modal"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(draft);
        }}
      >
        <header>
          <div>
            <span>Local configuration</span>
            <h2>API 设置</h2>
          </div>
          <button type="button" className="modal-icon" onClick={onClose} aria-label="关闭">
            <X size={20} />
          </button>
        </header>
        {(["llm", "image"] as const).map((group) => (
          <fieldset key={group}>
            <legend>{group === "llm" ? "大语言模型 API" : "生图模型 API"}</legend>
            <label>
              <span>API 地址 / Base URL</span>
              <input
                type="url"
                value={draft[group].url}
                onChange={(event) => update(group, "url", event.target.value)}
                placeholder="https://api.example.com/v1"
              />
            </label>
            <label>
              <span>API Key</span>
              <input
                type="password"
                value={draft[group].key}
                onChange={(event) => update(group, "key", event.target.value)}
                placeholder="sk-..."
              />
            </label>
            <label>
              <span>模型</span>
              <input
                value={draft[group].model}
                onChange={(event) => update(group, "model", event.target.value)}
                placeholder={group === "llm" ? "gpt-4o-mini" : "gpt-image-1"}
              />
            </label>
          </fieldset>
        ))}
        <button type="submit" className="settings-save">
          保存到当前浏览器
        </button>
      </form>
    </div>
  );
}

function PreviewModal({
  item,
  onClose
}: {
  item: GeneratedImage | null;
  onClose: () => void;
}) {
  if (!item) return null;
  return (
    <div className="modal-layer" role="dialog" aria-modal="true" aria-label="图片预览">
      <button className="modal-backdrop" onClick={onClose} aria-label="关闭图片预览" />
      <section className="preview-modal">
        <header>
          <div>
            <span>{item.styleName}</span>
            <h2>{item.title}</h2>
          </div>
          <div className="flex gap-2">
            <a
              className="modal-icon"
              href={`/api/download-output?url=${encodeURIComponent(item.url || item.image)}&name=${encodeURIComponent(`${item.title}.png`)}`}
              aria-label="下载图片"
            >
              <Download size={18} />
            </a>
            <button className="modal-icon" onClick={onClose} aria-label="关闭">
              <X size={20} />
            </button>
          </div>
        </header>
        <div className="preview-layout">
          <img src={item.image} alt={item.title} />
          <div>
            <strong>本张图片提示词</strong>
            <pre>{item.prompt}</pre>
          </div>
        </div>
      </section>
    </div>
  );
}

function App() {
  const [api, setApi] = useState<ApiConfig>(readStoredApi);
  const [generated, setGenerated] = useState<GeneratedImage[]>([]);
  const [history, setHistory] = useState<GeneratedImage[]>(readHistory);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [preview, setPreview] = useState<GeneratedImage | null>(null);
  const [resultStatus, setResultStatus] = useState(
    "输入创意需求后，生成结果会在这里按不同参考素材完整展示。"
  );

  const historyCount = useMemo(() => history.length, [history]);

  const addGenerated = (items: GeneratedImage[], status: string) => {
    setGenerated(items);
    setResultStatus(status);
    setHistory((current) => {
      const next = [...items, ...current].slice(0, 80);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      return next;
    });
  };

  return (
    <main>
      <Navigation onHistory={() => setHistoryOpen(true)} onSettings={() => setSettingsOpen(true)} />
      <section className="relative min-h-[100svh] overflow-hidden">
        <video
          className="hero-background-video absolute inset-0 h-full w-full object-cover"
          src={VIDEO_URL}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
        />
        <div className="relative z-10 flex min-h-[100svh] flex-col justify-center px-6 pb-14 pt-28 md:px-12 lg:px-20">
          <div className="mx-auto w-full max-w-6xl text-center text-white">
            <AnimatedText
              as="h1"
              className="display-heading text-4xl font-normal leading-[0.96] sm:text-5xl md:text-6xl lg:text-7xl"
            >
              Design begins with one clear idea
            </AnimatedText>
            <AnimatedText className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-white/75 md:text-xl">
              Turn your brief into ten distinct visual directions.
            </AnimatedText>
            <div className="mt-9 md:mt-11">
              <GeneratorPanel api={api} onGenerated={addGenerated} />
            </div>
            <p className="mt-4 text-xs font-medium text-white/60">
              已保存 {historyCount} 条生成记录
            </p>
          </div>
        </div>
        <div
          className="absolute inset-x-0 bottom-0 z-20 h-8 bg-gradient-to-b from-transparent to-black"
          aria-hidden="true"
        />
      </section>

      <Results items={generated} status={resultStatus} onPreview={setPreview} />
      <HistoryDrawer
        open={historyOpen}
        items={history}
        onClose={() => setHistoryOpen(false)}
        onClear={() => {
          if (!window.confirm("确定清空全部生成记录吗？")) return;
          localStorage.removeItem(HISTORY_KEY);
          setHistory([]);
        }}
        onPreview={(item) => {
          setHistoryOpen(false);
          setPreview(item);
        }}
      />
      <SettingsModal
        open={settingsOpen}
        value={api}
        onClose={() => setSettingsOpen(false)}
        onSave={(value) => {
          setApi(value);
          localStorage.setItem(API_KEY, JSON.stringify(value));
          setSettingsOpen(false);
        }}
      />
      <PreviewModal item={preview} onClose={() => setPreview(null)} />
    </main>
  );
}

function AppWrapper() {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <>
      <AnimatePresence mode="wait">
        {isLoading ? (
          <LoadingScreen key="loading-screen" onComplete={() => setIsLoading(false)} />
        ) : null}
      </AnimatePresence>
      <div
        style={{
          opacity: isLoading ? 0 : 1,
          transition: "opacity 0.5s ease-out"
        }}
      >
        <App />
      </div>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppWrapper />
  </React.StrictMode>
);
