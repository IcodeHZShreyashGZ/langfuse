import { useMemo, useState } from "react";

import { type FilterState } from "@langfuse/shared";

import Header from "@/src/components/layouts/header";
import { apiKeySearchRegistry } from "@/src/features/apiKeys/apiKeySearchRegistry";
import { CreateApiKeyButton } from "@/src/features/apiKeys/components/CreateApiKeyButton";
import { ConnectedServiceAccountApiKeyTable } from "@/src/features/apiKeys/components/ServiceAccountApiKeyTable/ConnectedServiceAccountApiKeyTable";
import { TableSearchBar } from "@/src/features/search-bar/components/TableSearchBar";
import { withFieldOptions } from "@/src/features/search-bar/lib/fields";
import { type ObservedOptions } from "@/src/features/search-bar/lib/observed-options";

/** ApiKeysSettings is the organization settings page for every API key the member may see */
export function ApiKeysSettings({
  organization,
}: {
  organization: {
    id: string;
    name: string;
    projects: { id: string; name: string; deletedAt?: Date | string | null }[];
  };
}) {
  return (
    <div className="flex flex-col gap-6">
      <Header
        title="API keys"
        help={{
          description: "Learn more about API keys",
          href: "https://langfuse.com/docs/api#authentication",
        }}
      />
      {/* Remount per organization so search, filters, sort and pages never carry over. */}
      <ApiKeysSettingsContent
        key={organization.id}
        organization={organization}
      />
    </div>
  );
}

/** ApiKeysSettingsContent holds the page's search and filter */
function ApiKeysSettingsContent({
  organization,
}: {
  organization: {
    id: string;
    name: string;
    projects: { id: string; name: string; deletedAt?: Date | string | null }[];
  };
}) {
  const [filter, setFilter] = useState<FilterState>([]);
  const [searchQuery, setSearchQuery] = useState<string | null>(null);
  const { registry, observed } = useProjectSearch(organization.projects);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <TableSearchBar
            tableName="api-keys"
            registry={registry}
            filterState={filter}
            setFilterState={setFilter}
            observed={observed}
            isV4={false}
            search={{ query: searchQuery, setQuery: setSearchQuery }}
          />
        </div>
        <CreateApiKeyButton
          orgId={organization.id}
          defaultResource={{ orgId: organization.id }}
        />
      </div>
      <section className="flex flex-col gap-2">
        <div className="flex flex-col gap-0.5">
          <h4 className="text-primary text-lg font-bold">
            Service account API keys
          </h4>
          <span className="text-muted-foreground text-xs">
            Use for services and integrations, scoped to the organization or a
            project.
          </span>
        </div>
        <ConnectedServiceAccountApiKeyTable
          orgId={organization.id}
          orgName={organization.name}
          filter={filter}
          searchQuery={searchQuery}
        />
      </section>
    </>
  );
}

/** useProjectSearch lets the search bar take and suggest the organization's live projects by name */
function useProjectSearch(
  projects: { id: string; name: string; deletedAt?: Date | string | null }[],
): { registry: typeof apiKeySearchRegistry; observed: ObservedOptions } {
  return useMemo(() => {
    const liveProjects = projects.filter((project) => !project.deletedAt);
    return {
      registry: withFieldOptions(
        apiKeySearchRegistry,
        "project",
        liveProjects.map((project) => ({
          value: project.id,
          displayValue: project.name,
        })),
      ),
      observed: {
        project: liveProjects.map((project) => ({ value: project.id })),
      },
    };
  }, [projects]);
}
