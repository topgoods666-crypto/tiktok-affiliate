import { NextResponse } from "next/server";
import { parseExcelBuffer } from "@/lib/excel-parser";
import { addProducts } from "@/lib/products";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext !== "xlsx" && ext !== "xls") {
      return NextResponse.json(
        { error: "Invalid file type. Please upload .xlsx or .xls" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const parsed = await parseExcelBuffer(buffer);

    if (parsed.length === 0) {
      return NextResponse.json(
        { error: "No valid products found in Excel file" },
        { status: 400 }
      );
    }

    const allProducts = await addProducts(parsed);

    return NextResponse.json({
      message: `Successfully imported ${parsed.length} products`,
      imported: parsed.length,
      total: allProducts.length,
      products: parsed,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
