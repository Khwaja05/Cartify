import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../src/db/db.js";
import productModel from "../src/models/product.model.js";

/**
 * One-time migration script to rename all 12 Cartify products.
 *
 * Safety:
 * - Matches products by exact old name.
 * - Updates ONLY the `name` field using $set.
 * - Preserves _id and all other fields.
 * - Skips products that already have the new name (safe to re-run).
 * - Does not delete, drop, or recreate anything.
 * - Does not touch users, carts, or orders.
 */

const NAME_MAPPING = [
    { oldName: "Vintage Fade Tee", newName: "Washed Heritage Tee" },
    { oldName: "Brush Stroke Tee", newName: "Abstract Motion Tee" },
    { oldName: "Minimal Line Tee", newName: "Outline Essential Tee" },
    { oldName: "Color Block Tee", newName: "Contrast Panel Tee" },
    { oldName: "Oversized Hoodie", newName: "Studio Oversized Hoodie" },
    { oldName: "Zip-Up Hoodie", newName: "Everyday Zip Hoodie" },
    { oldName: "Tie-Dye Hoodie", newName: "Cloudwash Hoodie" },
    { oldName: "Graphic Hoodie", newName: "Afterhours Graphic Hoodie" },
    { oldName: "Classic Snapback", newName: "Core Street Cap" },
    { oldName: "Embroidered Cap", newName: "Heartline Embroidered Cap" },
    { oldName: "Bucket Hat", newName: "Utility Bucket Hat" },
    { oldName: "Dad Hat", newName: "Relaxed Curve Cap" },
];

async function renameProducts() {
    let exitCode = 0;

    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing in environment variables");
        }

        await connectDB();

        console.log("\n--- Cartify Product Rename Migration ---\n");

        let renamed = 0;
        let skipped = 0;
        let notFound = 0;

        for (const { oldName, newName } of NAME_MAPPING) {
            // Check if the product already has the new name (re-run safety)
            const alreadyRenamed = await productModel.findOne({ name: newName });

            if (alreadyRenamed) {
                console.log(`SKIPPED (already renamed): "${newName}"`);
                skipped++;
                continue;
            }

            // Find the product by its old name
            const product = await productModel.findOne({ name: oldName });

            if (!product) {
                console.log(`NOT FOUND: "${oldName}" — no product with this name exists`);
                notFound++;
                continue;
            }

            // Update only the name field, preserve everything else
            await productModel.updateOne(
                { _id: product._id },
                { $set: { name: newName } }
            );

            console.log(`RENAMED: "${oldName}" → "${newName}" (ID: ${product._id})`);
            renamed++;
        }

        console.log("\n--- Migration Summary ---");
        console.log(`Renamed:   ${renamed}`);
        console.log(`Skipped:   ${skipped} (already had new name)`);
        console.log(`Not found: ${notFound}`);
        console.log(`Total:     ${NAME_MAPPING.length}`);
        console.log("--- Migration Complete ---\n");
    } catch (error) {
        console.error("Migration failed:", error.message || error);
        exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }

        process.exit(exitCode);
    }
}

renameProducts();
