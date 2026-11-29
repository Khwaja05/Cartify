import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../src/db/db.js";
import productModel from "../src/models/product.model.js";

// Narrowly targeted, idempotent image path mapping for existing seeded products.
// Only updates `imageUrl` by product `name`; never deletes, recreates, or alters stock/prices.
const productImageMap = [
    { name: "Washed Heritage Tee", imageUrl: "/assets/products/tshirts/vintage-fade-tee.jpg" },
    { name: "Abstract Motion Tee", imageUrl: "/assets/products/tshirts/brush-stroke-tee.jpg" },
    { name: "Outline Essential Tee", imageUrl: "/assets/products/tshirts/minimal-line-tee.jpg" },
    { name: "Contrast Panel Tee", imageUrl: "/assets/products/tshirts/color-block-tee.jpg" },
    { name: "Studio Oversized Hoodie", imageUrl: "/assets/products/hoodies/oversized-hoodie.jpg" },
    { name: "Everyday Zip Hoodie", imageUrl: "/assets/products/hoodies/zip-up-hoodie.jpg" },
    { name: "Cloudwash Hoodie", imageUrl: "/assets/products/hoodies/tie-dye-hoodie.jpg" },
    { name: "Afterhours Graphic Hoodie", imageUrl: "/assets/products/hoodies/graphic-hoodie.jpg" },
    { name: "Core Street Cap", imageUrl: "/assets/products/hats/classic-snapback.jpg" },
    { name: "Heartline Embroidered Cap", imageUrl: "/assets/products/hats/embroidered-cap.jpg" },
    { name: "Utility Bucket Hat", imageUrl: "/assets/products/hats/bucket-hat.jpg" },
    { name: "Relaxed Curve Cap", imageUrl: "/assets/products/hats/dad-hat.jpg" }
];

async function updateProductImages() {
    let exitCode = 0;

    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing in environment variables");
        }

        await connectDB();

        let matchedCount = 0;
        let modifiedCount = 0;

        for (const item of productImageMap) {
            const result = await productModel.updateOne(
                { name: item.name },
                { $set: { imageUrl: item.imageUrl } }
            );

            if (result.matchedCount > 0) {
                matchedCount += result.matchedCount;
                modifiedCount += result.modifiedCount;
                console.log(
                    result.modifiedCount > 0
                        ? `Updated imageUrl for: ${item.name} -> ${item.imageUrl}`
                        : `Already up to date: ${item.name}`
                );
            } else {
                console.log(`Product not found in database (skipped): ${item.name}`);
            }
        }

        console.log(`Image update complete. Matched: ${matchedCount}, Modified: ${modifiedCount}`);
    } catch (error) {
        console.error("Image update failed:", error.message || error);
        exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }

        process.exit(exitCode);
    }
}

updateProductImages();
