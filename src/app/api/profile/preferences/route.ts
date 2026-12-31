import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth/session";
import { db } from "@/lib/auth/better-auth-adapter";
import {
  notificationPreferencesPatchSchema,
  resolveNotificationPreferences,
} from "@/lib/preferences";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface UserPreferencesDoc {
  _id: ObjectId | string;
  notificationPreferences?: Record<string, unknown> | null;
  updatedAt?: Date;
}

/**
 * Mirrors @better-auth/mongo-adapter's coerceToIdType/serializeID behavior:
 * coerce to ObjectId when valid, otherwise fall back to the raw string id.
 */
function toMongoUserId(id: string): ObjectId | string {
  try {
    return new ObjectId(id);
  } catch {
    return id;
  }
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const userDoc = await db
      .collection<UserPreferencesDoc>("user")
      .findOne(
        { _id: toMongoUserId(session.id) },
        { projection: { notificationPreferences: 1 } }
      );

    if (!userDoc) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      preferences: resolveNotificationPreferences(
        userDoc.notificationPreferences
      ),
    });
  } catch (error) {
    console.error(
      "[Profile Preferences GET] Error:",
      error instanceof Error ? error.message : error
    );
    return NextResponse.json(
      { success: false, message: "Failed to load notification preferences" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  const parsed = notificationPreferencesPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid notification preferences payload",
      },
      { status: 400 }
    );
  }

  const partialUpdate: Record<string, boolean> = {};
  if (parsed.data.floodWarning !== undefined) {
    partialUpdate.floodWarning = parsed.data.floodWarning;
  }
  if (parsed.data.dangerAlerts !== undefined) {
    partialUpdate.dangerAlerts = parsed.data.dangerAlerts;
  }
  if (parsed.data.emailNotifications !== undefined) {
    partialUpdate.emailNotifications = parsed.data.emailNotifications;
  }

  try {
    // MongoDB driver 7.x returns the document (or null) directly when
    // includeResultMetadata is false. The aggregation-pipeline update merges
    // only supplied keys atomically, preserving omitted keys and saved false
    // values while safely handling missing, null, or non-object fields.
    const updatedDoc = await db
      .collection<UserPreferencesDoc>("user")
      .findOneAndUpdate(
        { _id: toMongoUserId(session.id) },
        [
          {
            $set: {
              notificationPreferences: {
                $mergeObjects: [
                  {
                    $cond: [
                      {
                        $eq: [{ $type: "$notificationPreferences" }, "object"],
                      },
                      "$notificationPreferences",
                      {},
                    ],
                  },
                  partialUpdate,
                ],
              },
              updatedAt: new Date(),
            },
          },
        ],
        {
          returnDocument: "after",
          includeResultMetadata: false,
          projection: { notificationPreferences: 1 },
        }
      );

    if (!updatedDoc) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      preferences: resolveNotificationPreferences(
        updatedDoc.notificationPreferences
      ),
    });
  } catch (error) {
    console.error(
      "[Profile Preferences PATCH] Error:",
      error instanceof Error ? error.message : error
    );
    return NextResponse.json(
      { success: false, message: "Failed to update notification preferences" },
      { status: 500 }
    );
  }
}
