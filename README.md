# AI ReVision for Forensic Imaging (React Version)

This application assists forensic experts by generating realistic human facial images from sketches, blurred photos, or textual descriptions using the Google Gemini API.

This project is a single-page application built with React and TypeScript.

## Features

-   **Multi-modal Input:** Generate images from any combination of a sketch, a blurred photo, and a textual description.
-   **Detailed Refinements:** Use sliders and dropdowns to specify details like age, gender expression, hair length, eye color, and more.
-   **Multiple Generation Styles:**
    -   **Gemini:** Fast, versatile, and context-aware generation.
    -   **GAN (Emulated):** Aims for a hyper-realistic, perfected style emulated via specific prompting with Gemini.
    -   **Photorealistic vs. 3D Render:** Choose between a standard photorealistic output or a 3D model render showing multiple angles.
-   **Iterative Refinement:** Select a generated image and provide further text prompts to refine it.
-   **Result Sharing:** View a shareable, results-only page.

## How to Run

This is a frontend application that runs entirely in the browser.

1.  Ensure you have an environment variable `API_KEY` set with your Google Gemini API key. The application is configured to use this automatically.
2.  Serve the `index.html` file using any static file server.

## Project Structure

-   `index.html`: The main entry point for the application.
-   `index.tsx`: The React application root.
-   `App.tsx`: The main application component, managing state and logic.
-   `components/`: Contains all the reusable React components.
-   `services/`: Houses the logic for interacting with the Gemini API.
-   `types.ts`: Defines the TypeScript types used throughout the application.
