import { NextResponse } from "next/server";
import { getProducts, updateProduct } from "@/lib/products";
import { generateProductImage } from "@/lib/image-generator";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { productIds } = body as { productIds?: string[] };

    const allProducts = await getProducts();

    const targets = productIds
      ? allProducts.filter((p) => productIds.includes(p.id))
      : allProducts.filter((p) => !p.imageGenerated || p.images.length === 0);

    if (targets.length === 0) {
      return NextResponse.json({
        message: "No products need image generation",
        results: [],
      });
    }

    const results = [];

    for (const product of targets) {
      const result = await generateProductImage(product);
      results.push(result);

      if (result.status === "success" && result.url) {
        await updateProduct(product.id, {
          imageGenerated: true,
          images: [
            ...product.images,
            {
              url: result.url,
              alt: product.name,
              isPrimary: product.images.length === 0,
              generatedByAI: true,
            },
          ],
        });
      }
    }

    const succeeded = results.filter((r) => r.status === "success").length;
    const failed = results.filter((r) => r.status === "failed").length;

    return NextResponse.json({
      message: `Generated ${succeeded} images, ${failed} failed`,
      results,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
