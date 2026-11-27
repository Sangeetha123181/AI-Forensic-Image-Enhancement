import { GoogleGenAI, Modality, Part } from "@google/genai";
import type { ImageInputState, OutputStyle } from '../types';

const MODEL_NAME = 'gemini-2.5-flash-image';

// This is a simulation. In a real-world scenario, this service would
// make an API call to a backend server running a GAN model.
// Here, we're using Gemini with a specific prompt to emulate the GAN style.

const generateSingleImageGAN = async (ai: GoogleGenAI, parts: Part[]): Promise<string | null> => {
    const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts: parts },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    const imagePart = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
    if (imagePart && imagePart.inlineData) {
        const base64ImageBytes: string = imagePart.inlineData.data;
        return `data:${imagePart.inlineData.mimeType};base64,${base64ImageBytes}`;
    }
    return null;
}

export const generateFaceWithGAN = async (
  sketch: ImageInputState,
  blurred: ImageInputState,
  description: string,
  outputStyle: OutputStyle,
  count: number = 4
): Promise<string[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Modified prompt to emulate a GAN style
  let basePromptText = `Generate a photorealistic human face based on the following inputs.
  **IMPORTANT**: Emulate the visual aesthetic of a high-quality GAN (Generative Adversarial Network) like StyleGAN. This means the output should have hyper-realistic, almost flawless skin texture, sharp details, and a distinct, studio-portrait lighting style. The background should be simple and out of focus. Avoid artistic styles; aim for photorealism as interpreted by a GAN.
  Do not include any text or watermarks on the image.
  Focus on creating a single, clear, forward-facing portrait.`;
  
  if (outputStyle === '3d_render') {
      basePromptText = `Generate a hyper-realistic 3D portrait of a human face, emulating the distinct aesthetic of a top-tier GAN (like StyleGAN) rendering a cinematic 3D model. The result should merge the flawless, perfected quality of a GAN with the grounded realism of a V-Ray or Arnold render.
      Key features to include:
      - **Skin Texture:** Flawless yet highly detailed skin, combining GAN-perfected smoothness with visible pores and realistic subsurface scattering (SSS).
      - **Lighting:** Use dramatic, high-contrast studio portrait lighting. The lighting should feel artificial and perfected, characteristic of a GAN, but still cast physically accurate soft shadows.
      - **Eyes & Hair:** Create hyper-sharp, wet, reflective eyes and individually rendered hair strands with a perfect, glossy sheen.
      - **Background:** The background should be a simple, dark, and completely out-of-focus bokeh, typical of a professional portrait shot.
      Do not include any text or watermarks on the image. Focus on creating a single, clear portrait.`
  }

  const baseParts: Part[] = [];

  // For image-based generation, the image should come first.
  if (sketch.base64 && sketch.file) {
    baseParts.push({
      inlineData: {
        mimeType: sketch.file.type,
        data: sketch.base64,
      },
    });
  }
  if (blurred.base64 && blurred.file) {
    baseParts.push({
      inlineData: {
        mimeType: blurred.file.type,
        data: blurred.base64,
      },
    });
  }
  
  let descriptiveText = basePromptText;
  if (sketch.file) {
    descriptiveText += "\n- The sketch provides the core facial structure.";
  }
  if (blurred.file) {
     descriptiveText += "\n- The blurred photo provides color and lighting references.";
  }
  if (description) {
    descriptiveText += `\n- Text description for specific details: "${description}"`;
  }
  baseParts.push({ text: descriptiveText });
  

  if (baseParts.length === 1 && !description && !sketch.file && !blurred.file) {
    throw new Error("At least one input (sketch, blurred image, or description) is required.");
  }

  
  try {
    const imageUrls: string[] = [];

    if (outputStyle === '3d_render') {
        const views = [
            'Render a front-facing view.',
            'Render a profile view from the left side.',
            'Render a three-quarter view, with the head turned towards the viewer\'s left.',
            'Render a three-quarter view, with the head turned towards the viewer\'s right.'
        ];

        for (const view of views) {
            const viewParts: Part[] = [];
            if (sketch.base64 && sketch.file) viewParts.push(baseParts[0]);
            if (blurred.base64 && blurred.file) viewParts.push(baseParts[sketch.file ? 1 : 0]);
            viewParts.push({ text: `${descriptiveText}\n- ${view}` });

            const imageUrl = await generateSingleImageGAN(ai, viewParts);
            if (imageUrl) {
                imageUrls.push(imageUrl);
            }
        }
    } else {
      // Generate images one by one to get more variety, simulating different GAN seeds.
      for (let i = 0; i < count; i++) {
        const imageUrl = await generateSingleImageGAN(ai, baseParts);
        if (imageUrl) {
            imageUrls.push(imageUrl);
        }
      }
    }

    if (imageUrls.length === 0) {
      throw new Error("No images were generated by the API.");
    }

    return imageUrls;

  } catch (error) {
    console.error("Error calling Gemini API (GAN emulation):", error);
    if (String(error).includes('RESOURCE_EXHAUSTED')) {
        throw new Error("API rate limit exceeded. Please wait a moment before trying again.");
    }
    throw new Error("Failed to generate face with GAN emulation. Please check inputs.");
  }
};