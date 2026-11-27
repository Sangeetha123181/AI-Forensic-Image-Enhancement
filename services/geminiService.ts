import { GoogleGenAI, Modality, GenerateContentResponse, Part } from "@google/genai";
import type { ImageInputState, OutputStyle } from '../types';

const MODEL_NAME = 'gemini-2.5-flash-image';

const generateSingleImage = async (ai: GoogleGenAI, parts: Part[]): Promise<string | null> => {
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

export const generateFace = async (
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

  let basePromptText = `Generate a human face based on the following inputs.
  The output should be a high-resolution, realistic portrait.
  Do not include any text or watermarks on the image.
  Focus on creating a single, clear, forward-facing portrait.`;
  
  if (outputStyle === '3d_render') {
      basePromptText = `Generate a hyper-realistic 3D portrait render of a human face based on the following inputs. The final image should be indistinguishable from a real photograph. Emulate the quality of a digital human from a cinematic render using Arnold or V-Ray.
      Key features to include:
      - **Skin:** Detailed pores, realistic subsurface scattering (SSS) for soft light diffusion, subtle micro-blemishes, and a natural specular sheen.
      - **Eyes:** Wet, reflective eyes with detailed iris coloration and subtle sclera veins.
      - **Hair:** Render individual hair strands (alembic groom style) with natural flyaway hairs.
      - **Lighting:** Use realistic, soft studio lighting from an HDRI map, creating soft shadows and a gentle rim light to define the form.
      - **Camera:** The background should be a simple, out-of-focus neutral gray, simulating a shallow depth of field from a portrait lens.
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
    descriptiveText += "\n- Use the first provided image (the sketch) as the primary structural reference for the face shape, features, and their placement.";
  }
  if (blurred.file) {
    descriptiveText += "\n- Use the second provided image (the blurred photo) as a reference for skin tone, hair color, eye color, and general lighting conditions.";
  }
  if (description) {
    descriptiveText += `\n- Adhere to the following textual description for specific details: "${description}"`;
  }
  baseParts.push({ text: descriptiveText });


  if (baseParts.length === 1 && !description && !sketch.file && !blurred.file) { // Only text part with base prompt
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
            // Create a fresh parts array for each view, ensuring the descriptive text comes after any images
            const viewParts: Part[] = [];
            if (sketch.base64 && sketch.file) viewParts.push(baseParts[0]);
            if (blurred.base64 && blurred.file) viewParts.push(baseParts[sketch.file ? 1 : 0]);
            viewParts.push({ text: `${descriptiveText}\n- ${view}` });
            
            const imageUrl = await generateSingleImage(ai, viewParts);
            if (imageUrl) {
                imageUrls.push(imageUrl);
            }
        }
    } else {
        for (let i = 0; i < count; i++) {
            const imageUrl = await generateSingleImage(ai, baseParts);
            if (imageUrl) {
                imageUrls.push(imageUrl);
            }
        }
    }


    if (imageUrls.length === 0) {
      throw new Error("No images were generated by the API.");
    }
    
    if (imageUrls.length < count) {
        console.warn(`Requested ${count} images, but only received ${imageUrls.length}.`);
    }

    return imageUrls;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (String(error).includes('RESOURCE_EXHAUSTED')) {
        throw new Error("API rate limit exceeded. Please wait a moment before trying again.");
    }
    throw new Error("Failed to generate face. Please check the inputs and try again.");
  }
};

export const refineFace = async (
  baseImage: { base64: string; mimeType: string },
  description: string,
  count: number = 4
): Promise<string[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const promptText = `Refine the provided image by applying the following changes: "${description}".
    Generate a new human face that incorporates these changes while maintaining the original's core identity and visual style (e.g., if it's photorealistic, keep it photorealistic; if it's a 3D render, keep it a 3D render).
    Output only the image, with no text or watermarks.`;

  const parts: Part[] = [];

  parts.push({
    inlineData: {
      mimeType: baseImage.mimeType,
      data: baseImage.base64,
    },
  });
  parts.push({ text: promptText });

  try {
    const imageUrls: string[] = [];
    for (let i = 0; i < count; i++) {
        const imageUrl = await generateSingleImage(ai, parts);
        if (imageUrl) {
            imageUrls.push(imageUrl);
        }
    }

    if (imageUrls.length === 0) {
      throw new Error("No images were generated by the API.");
    }
    
    if (imageUrls.length < count) {
        console.warn(`Requested ${count} images, but only received ${imageUrls.length}.`);
    }

    return imageUrls;
  } catch (error) {
    console.error("Error calling Gemini API for refinement:", error);
    if (String(error).includes('RESOURCE_EXHAUSTED')) {
        throw new Error("API rate limit exceeded during refinement. Please wait a moment before trying again.");
    }
    throw new Error("Failed to refine face. Please try again.");
  }
};