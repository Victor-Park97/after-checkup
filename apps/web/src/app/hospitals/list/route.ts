import type { NextRequest } from "next/server";
import { queryOf, readPlace } from "@/features/hospitals/map-search";
import { findHospitals } from "@/server/hospitals";

/** 정해 둔 지역과 진료과만 받는다. 아무 말이나 네이버에 보내는 통로가 되지 않게 한다(P7-2). */
export async function GET(request: NextRequest) {
  const place = readPlace(request.nextUrl.searchParams);
  const headers = { "Cache-Control": "no-store" };
  if (!place.department || !place.region) return Response.json(null, { status: 400, headers });
  const hospitals = await findHospitals(queryOf(place));
  return Response.json(hospitals, { status: hospitals ? 200 : 502, headers });
}
