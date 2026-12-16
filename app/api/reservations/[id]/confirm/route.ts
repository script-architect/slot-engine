import {NextRequest, NextResponse } from "next/server";
import {supabase} from "@/lib/supabase";

export async function PATCH(
    req: NextRequest,
    { params } : { params: Promise<{ id: string }> }
){
    try{
        // fecth ID from URL
        const { id: reservation_id } =  await params;

        if (!reservation_id) {
            return NextResponse.json({ error: "Reservation ID is required" }, {status: 400 });
        }

        const { data: reservation, error: fetchErr } = await supabase
        .from("reservations")
        .select("*")
        .eq("id", reservation_id)
        .single();

        if(fetchErr || !reservation ) {
            return NextResponse.json ({ error: "Reservation not found "}, {status: 404 });
        }

        if (reservation.status === "CONFIRMED") {
            return NextResponse.json({ reservation, message: " Already Confirmed" }, {status: 200 });
        }

        // only pending could be confirmed
        if (reservation.status !== "PENDING") {
            return NextResponse.json(
                { error: `Cannot confirm a reservation with status: ${reservation.status}`},
                {status: 409 }
            );
        }


        // status update
        const { data: updated, error: updateErr } = await supabase
        .from("reservations")
        .update({ status: "CONFIRMED"})
        .eq("id", reservation_id)
        .select()
        .single();

        if(updateErr) {
            return NextResponse.json({ error: updateErr.message }, {status: 500 });
        }

        return NextResponse.json({ reservation: updated }, {status: 200});
    }catch(err) {
        return NextResponse.json({ error: "Something went wrong "}, {status: 500});
    }
}