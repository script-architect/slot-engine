import { NextRequest, NextResponse } from "next/server";
import {supabase} from "@/lib/supabase";

export async function PATCH(
    req: NextRequest,
    { params }: {params: Promise<{ id: string }>}
){
    try {
        const { id : reservation_id } = await params;

        if(!reservation_id) {
            return NextResponse.json({ error: "Reservation ID is required "}, {status: 400});
        }

        // fetch the reservation
        const { data: reservation, error: fetchErr } = await supabase
        .from("reservations")
        .select("*")
        .eq("id", reservation_id)
        .single();

        if (fetchErr || !reservation) {
            return NextResponse.json({ error: "Reservation not found "}, {status : 404});
        }

        // guardrail
        if (reservation.status === "CANCELLED") {
            return NextResponse.json({ error: "Reservation is already cancelled" }, { status: 409 });
        }

        // update the status as CANCELLED 
        const { data: cancelledRes, error: cancelErr } = await supabase
        .from("reservations")
        .update({ status: "CANCELLED" })
        .eq("id", reservation_id )
        .neq("status", "CANCELLED")
        .select()
        .single();

    if (cancelErr || !cancelledRes) {
        return NextResponse.json({ error: "Could not cancel reservation " }, { status: 409})
    }
    // decreasing 1 booked_couunt of slot
    const {data: slot } = await supabase
    .from("slots")
    .select("booked_count")
    .eq("id", reservation.slot_id)
    .single();

    if (slot && slot.booked_count > 0 ) {
        await supabase
        .from("slots")
        .update({ booked_count: slot.booked_count - 1 })
        .eq("id", reservation.slot_id);
    }

    return NextResponse.json(
        {reservation: cancelledRes, message: " Booking cancelled & seat released" },
        {status: 200}
    );
} catch (err) {
    return NextResponse.json({ error: "Something went wrong "}, { status: 500 });}

}