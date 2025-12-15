import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// GET /api/products
export async function GET() {
    const products = await prisma.product.findMany();
    return NextResponse.json(products);
}

// POST /api/products
export async function POST(request) {
    const data = await request.json();

    const newProduct = await prisma.product.create({
        data: {
            name: data.name,
            price: Number(data.price)
        },
    });

    return NextResponse.json(newProduct);
}
