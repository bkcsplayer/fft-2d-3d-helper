import { GoogleGenAI } from "@google/genai";
import { ROOMIFY_RENDER_PROMPT } from "./constants";
import { getStoredApiKey } from "../components/ApiKeyManager";

export const fetchAsDataUrl = async (url: string): Promise<string> => {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Failed to fetch image: ${response.statusText}`);
    }

    const blob = await response.blob();

    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
};

export const generate3DView = async ({ sourceImage }: Generate3DViewParams) => {
    const apiKey = getStoredApiKey();
    
    if (!apiKey) {
        alert("Please enter your Google Gemini API Key at the bottom of the page first!");
        throw new Error("Missing API Key");
    }

    const genAI = new GoogleGenAI({ apiKey });

    const dataUrl = sourceImage.startsWith("data:")
        ? sourceImage
        : await fetchAsDataUrl(sourceImage);

    const base64Data = dataUrl.split(",")[1];
    const mimeType = dataUrl.split(";")[0].split(":")[1];

    if (!mimeType || !base64Data) throw new Error("Invalid source image payload");

    try {
        const response = await genAI.models.generateContent({
            model: "gemini-2.0-flash-exp", // Fallback if 3.1 fails, or use 2.5
            // Let's stick to the stable one we found earlier or the user preferred one
            model: "gemini-2.5-flash-image", 
            contents: [
                {
                    role: "user",
                    parts: [
                        {
                            inlineData: {
                                mimeType,
                                data: base64Data,
                            },
                        },
                        { text: ROOMIFY_RENDER_PROMPT },
                    ],
                },
            ],
            config: {
                responseModalities: ["Text", "Image"],
            },
        });

        const parts = response.candidates?.[0]?.content?.parts;
        if (!parts) return { renderedImage: null, renderedPath: undefined };

        for (const part of parts) {
            if (part.inlineData) {
                const renderedImage = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                return { renderedImage, renderedPath: undefined };
            }
        }

        return { renderedImage: null, renderedPath: undefined };
    } catch (e) {
        console.error("AI Generation Error:", e);
        if (e.toString().includes("API key")) {
            alert("Invalid API Key. Please check your settings.");
        }
        throw e;
    }
};
