import { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

const INITIAL_TEST_STATE = {
  status: "Sin probar",
  error: "",
  loading: false
};

export default function App() {
  const [integrations, setIntegrations] = useState(null);
  const [loading, setLoading] = useState({
    integrations: false
  });
  const [pageError, setPageError] = useState("");
  const [tests, setTests] = useState({
    s3: INITIAL_TEST_STATE,
    aiStudio: INITIAL_TEST_STATE
  });
  const [imagePrompt, setImagePrompt] = useState("Describe con detalle qué ves en esta imagen.");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [imageAnalysis, setImageAnalysis] = useState({
    loading: false,
    error: "",
    text: ""
  });

  useEffect(() => {
    async function bootstrap() {
      try {
        setLoading((current) => ({ ...current, integrations: true }));
        setPageError("");
        const data = await request("/api/integrations");
        setIntegrations(data);
      } catch (requestError) {
        setPageError(requestError.message);
      } finally {
        setLoading((current) => ({ ...current, integrations: false }));
      }
    }

    bootstrap();
  }, []);

  async function request(path, options = {}) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      },
      ...options
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Request failed");
    }

    return data;
  }

  function updateTestState(key, nextState) {
    setTests((current) => ({
      ...current,
      [key]: {
        ...current[key],
        ...nextState
      }
    }));
  }

  async function loadIntegrations() {
    try {
      setLoading((current) => ({ ...current, integrations: true }));
      setPageError("");
      const data = await request("/api/integrations");
      setIntegrations(data);
    } catch (requestError) {
      setPageError(requestError.message);
    } finally {
      setLoading((current) => ({ ...current, integrations: false }));
    }
  }

  async function testS3Connection() {
    try {
      updateTestState("s3", {
        status: "Probando...",
        error: "",
        loading: true
      });
      await request("/api/aws/s3/test");
      updateTestState("s3", {
        status: "Conectado",
        error: "",
        loading: false
      });
    } catch (requestError) {
      updateTestState("s3", {
        status: "Fallido",
        error: requestError.message,
        loading: false
      });
    }
  }

  async function testAiStudioConnection() {
    try {
      updateTestState("aiStudio", {
        status: "Probando...",
        error: "",
        loading: true
      });
      await request("/api/google/ai-studio/generate", {
        method: "POST",
        body: JSON.stringify({
          prompt: "Responde solo con OK."
        })
      });
      updateTestState("aiStudio", {
        status: "Conectado",
        error: "",
        loading: false
      });
    } catch (requestError) {
      updateTestState("aiStudio", {
        status: "Fallido",
        error: requestError.message,
        loading: false
      });
    }
  }

  async function handleImageSelection(event) {
    const file = event.target.files?.[0];

    if (!file) {
      setSelectedImage(null);
      setImagePreviewUrl("");
      setImageAnalysis({
        loading: false,
        error: "",
        text: ""
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      setSelectedImage({
        name: file.name,
        type: file.type || "image/jpeg",
        dataUrl: result
      });
      setImagePreviewUrl(result);
      setImageAnalysis({
        loading: false,
        error: "",
        text: ""
      });
    };
    reader.readAsDataURL(file);
  }

  async function analyzeImage() {
    if (!selectedImage?.dataUrl) {
      setImageAnalysis({
        loading: false,
        error: "Selecciona una imagen antes de enviarla.",
        text: ""
      });
      return;
    }

    const [, base64Payload = ""] = selectedImage.dataUrl.split(",");

    try {
      setImageAnalysis({
        loading: true,
        error: "",
        text: ""
      });

      const data = await request("/api/google/ai-studio/describe-image", {
        method: "POST",
        body: JSON.stringify({
          prompt: imagePrompt,
          mimeType: selectedImage.type,
          imageBase64: base64Payload
        })
      });

      setImageAnalysis({
        loading: false,
        error: "",
        text: data.text || "No hubo texto en la respuesta."
      });
    } catch (requestError) {
      setImageAnalysis({
        loading: false,
        error: requestError.message,
        text: ""
      });
    }
  }

  return (
    <main className="page-shell">
      <section className="hero">
        <p className="eyebrow">Node.js + Express + React</p>
        <h1>API Playground</h1>
        <p className="hero-copy">
          Prueba conexiones a endpoints con un clic y revisa al instante si quedaron conectados o fallaron.
        </p>
        <div className="hero-actions">
          <button onClick={loadIntegrations} disabled={loading.integrations}>
            {loading.integrations ? "Consultando..." : "Actualizar estado"}
          </button>
          <span className="api-url">{API_BASE_URL}</span>
        </div>
      </section>

      {pageError ? <p className="error-banner">{pageError}</p> : null}

      <section className="grid">
        <article className="panel">
          <div className="panel-header">
            <div>
              <p className="section-label">AWS</p>
              <h2>S3</h2>
            </div>
            <div className="test-row">
              <button onClick={testS3Connection} disabled={tests.s3.loading}>
                {tests.s3.loading ? "Probando..." : "Probar conexion"}
              </button>
              <span className={`status-pill ${getStatusClassName(tests.s3.status)}`}>
                {tests.s3.status}
              </span>
            </div>
          </div>

          <p className="config-line">
            Configuracion: {integrations?.awsS3?.configured ? "lista" : "pendiente"}
          </p>
          <p className="helper-copy">
            Valida acceso al bucket configurado en `AWS_S3_BUCKET` sin pedir `s3:ListAllMyBuckets`.
          </p>
          {integrations?.awsS3?.bucket ? (
            <p className="helper-copy">Bucket configurado: {integrations.awsS3.bucket}</p>
          ) : null}
          {tests.s3.error ? <p className="inline-error">{tests.s3.error}</p> : null}
        </article>

        <article className="panel">
          <div className="panel-header">
            <div>
              <p className="section-label">Google Cloud</p>
              <h2>AI Studio</h2>
            </div>
            <div className="test-row">
              <button onClick={testAiStudioConnection} disabled={tests.aiStudio.loading}>
                {tests.aiStudio.loading ? "Probando..." : "Probar conexion"}
              </button>
              <span className={`status-pill ${getStatusClassName(tests.aiStudio.status)}`}>
                {tests.aiStudio.status}
              </span>
            </div>
          </div>

          <p className="config-line">
            Configuracion: {integrations?.googleAiStudio?.configured ? "lista" : "pendiente"}
          </p>
          <p className="helper-copy">
            Ejecuta un prompt mínimo contra Gemini API en AI Studio para verificar la API key y el acceso.
          </p>
          {tests.aiStudio.error ? <p className="inline-error">{tests.aiStudio.error}</p> : null}

          <div className="vision-box">
            <p className="config-line">Analizar imagen</p>
            <p className="helper-copy">
              Sube una imagen y Gemini te responderá qué ve.
            </p>

            <label className="upload-field">
              <span>Imagen</span>
              <input type="file" accept="image/*" onChange={handleImageSelection} />
            </label>

            <label className="upload-field">
              <span>Prompt</span>
              <textarea
                rows="4"
                value={imagePrompt}
                onChange={(event) => setImagePrompt(event.target.value)}
              />
            </label>

            {imagePreviewUrl ? (
              <img className="image-preview" src={imagePreviewUrl} alt="Vista previa para analizar" />
            ) : null}

            <div className="test-row">
              <button onClick={analyzeImage} disabled={imageAnalysis.loading || !selectedImage}>
                {imageAnalysis.loading ? "Analizando..." : "Enviar imagen"}
              </button>
              {selectedImage ? <span className="file-label">{selectedImage.name}</span> : null}
            </div>

            {imageAnalysis.error ? <p className="inline-error">{imageAnalysis.error}</p> : null}
            {imageAnalysis.text ? (
              <div className="response-box">
                <p className="section-label">Respuesta</p>
                <p>{imageAnalysis.text}</p>
              </div>
            ) : null}
          </div>
        </article>
      </section>
    </main>
  );
}

function getStatusClassName(status) {
  if (status === "Conectado") {
    return "ok";
  }

  if (status === "Fallido") {
    return "fail";
  }

  return "idle";
}
