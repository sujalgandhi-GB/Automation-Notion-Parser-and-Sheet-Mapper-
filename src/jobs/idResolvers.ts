
// Map for Position IDs -> Position Names
// TODO: User to populate with all relevant IDs
export const positionIdToName = new Map<string, string>([
    ["25b815dd-f30b-80d2-bf77-f92144a63377", "Content Creator"],
    ["23a815dd-f30b-80b0-81ff-f5e2dc0121c4", "Intern"],
    ["236815dd-f30b-8081-91e7-d23a7987d608", "Team Lead"],
    ["236815dd-f30b-800e-b297-fe2fab896082", "Knowledge Lead"],
    ["23a815dd-f30b-8058-9fa3-cf17db92c919", "Volunteer"],
    ["236815dd-f30b-800f-8aa0-e3f12baf84f5", ""],
    ["25b815dd-f30b-8044-8089-c72e5e8ee712", "Software Developer"],
]);

// Map for Team IDs -> Team Names
// Mapped from user data
export const teamIdToName = new Map<string, string>([
    ["f47d2383-8e95-4ed8-9371-4c20214d4b5c", "wil-uni-nottingham"],
    ["91d4c937-8e3d-49c8-8b41-0803d75e00e7", "marketing"],
    ["ac2ec250-e593-4481-9085-aa1f3bad008e", "wil-uni-georgebrown-ux"],
    ["8d350a9c-6df3-46b8-8d97-622f7f787520", "wil-codex-georgebrown-biz2"],
    ["7fd7acb1-c741-439e-b224-c629b7e00077", "wil-uni-volunteers2024"],
    ["5d4bb5e8-a244-4968-bff2-1770592b9fd9", "wil-admin-scrum"],
    ["770a0a5a-1b9f-46ea-b8e7-f4348e0d3509", "wil-admin-thejobhackers"],
    ["8ed4eb04-9f3c-4e64-a195-214800c78b95", "wil-marketing-hyperisland"],
    ["d167817b-c1c3-4bcd-8872-f1b8a28c5716", "wil-uni-asu-mesh"],
    ["28eea0a8-a1a7-4e44-85a7-62bef5f72acc", "wil-codex-volunteers2023"],
    ["919d4796-1a23-4f49-a995-aaaf70dc9942", "wil-uni-ccsu-blue"],
    ["5e2eb06f-f066-4073-bb91-74846ffbffb8", "wil-codex-cbu"],
    ["59fb8c60-18b6-4844-bab1-2b78b74d137d", "wil-codex-georgebrown-biz"],
    ["113815dd-f30b-8097-902e-eaa57e7746c9", "wil-codex-it"],
]);

/**
 * Resolves a single Position ID to a Name.
 * Returns empty string if not found.
 */
export function resolvePosition(id: string): string {
    if (!id) return "";
    return positionIdToName.get(id) || ""; // Return empty string if not found
}

/**
 * Resolves an array of Team IDs to a comma-separated string of Names.
 * Ignores IDs that don't have a mapped name.
 */
export function resolveTeams(ids: string[]): string {
    if (!ids || ids.length === 0) return "";

    return ids.map(id => teamIdToName.get(id))
        .filter(name => name) // Filter out undefined/null/empty
        .join(", ");
}
