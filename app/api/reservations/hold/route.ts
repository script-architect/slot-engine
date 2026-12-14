import {NextRequest, NextResponse } from "next/server";
import {supabase} from "@/lib/supabase";

export async function POST(req: NextRequest) {
    try{
        const body = await req.json();
        const {slot_id, user_ref} = body;

        if(!slot_id || !user_ref) {
            return NextResponse.json (
                {error: "slot_id and user_ref are required" },
                {status: 400}
            );
        }
// fetch slot and check capacity
        const {data: slot, error: slotErr } = await supabase
        .from("slots")
        .select("*")
        .eq("id", slot_id)
        .single();

        if(slotErr || !slot){
            return NextResponse.json({error: "Slot Not Found"}, {status: 404});
        }
        if(slot.booked_count >= slot.capacity) {
            return NextResponse.json({ error: "Slot is full"}, {status:409});
        }
        
        // Insert Reservation
        const { data: created , error: insertErr} = await supabase
        .from("reservations")
        .insert({
            slot_id,
            user_ref,
            status: "PENDING",
        })
        .select()
        .single();

        if(insertErr) {
            return NextResponse.json({ error: insertErr.message }, {status: 500 });
        }

        // increment booked_count on slot
        const { error: updateErr  } = await supabase
        .from("slots")
        .update({booked_count: slot.booked_count + 1 })
        .eq("id", slot_id);

        if(updateErr) {
            return NextResponse.json({ error: updateErr.message}, { status: 500});
        }

        return NextResponse.json({ reservation: created }, {status: 201});
    } catch {
        return NextResponse.json({ error: "Invalid JSON body"}, {status: 400});
    }
}