const URL = "http://localhost:3001/api/reservations/hold";
const SLOT_ID = "0aa1e31c-ecf8-49a4-83cc-dce289889ec6";

const users = ["rahul_1", "priya_2", "amit_3", "neha_4"];

async function runBatchBooking() {
  console.log("Sending 4 bookings at a time...\n");

  const requests = users.map(async (user) => {
    const res = await fetch(URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slot_id: SLOT_ID,
        user_ref: user,
      }),
    });

    const data = await res.json();
    return {
      user,
      status: res.status,
      result: data.error ? data.error : "Booked!",
    };
  });

  const results = await Promise.all(requests);
  console.table(results);
}

runBatchBooking();
