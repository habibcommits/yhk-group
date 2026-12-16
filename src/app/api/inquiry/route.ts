import { NextRequest, NextResponse } from "next/server";
import {
  getDivisionByKey,
  getEntityBySlug,
  isSubdomainKey,
} from "@/config/domains";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const divisionKey =
      typeof body?.division === "string" ? body.division.trim() : "";
    const entitySlug =
      typeof body?.entitySlug === "string" ? body.entitySlug.trim() : "";
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and project scope are required." },
        { status: 400 }
      );
    }

    if (!isSubdomainKey(divisionKey)) {
      return NextResponse.json(
        { error: "Please select a valid YHK Group division." },
        { status: 400 }
      );
    }

    const division = getDivisionByKey(divisionKey);
    if (!division) {
      return NextResponse.json(
        { error: "Division configuration not found." },
        { status: 404 }
      );
    }

    const entity = entitySlug
      ? getEntityBySlug(divisionKey, entitySlug)
      : undefined;

    const ticketId = `YHK-${division.key.toUpperCase()}-${Date.now()
      .toString(36)
      .toUpperCase()}`;

    // Hook point: forward to Resend / Slack / CRM webhook via env vars in production.
    return NextResponse.json({
      ok: true,
      ticketId,
      routedTo: {
        divisionKey: division.key,
        divisionName: division.name,
        fqdn: division.fqdn,
        entitySlug: entity?.slug,
        entityName: entity?.name,
      },
      message: `Your inquiry from ${name} (${email}) has been queued for ${division.name}${
        entity ? ` — ${entity.name}` : ""
      }.`,
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }
}
