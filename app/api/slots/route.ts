import { NextRequest, NextResponse} from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest){
    const {title, capacity } = await req.json();

    if (!title || !capacity || capacity <= 0) {
        return NextResponse.json({ error: "Please provide valid title and capacity"}, { status: 400});
    }

    const { data, error } = await supabase
    .from("slots")
    .insert({ title, capacity, booked_count: 0})
    .select()
    .single();

    if(error) return NextResponse.json({ error: error.message }, {status: 500});

    return NextResponse.json({ slot: data}, {status: 201});
}