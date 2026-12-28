import { type FilterState } from "@langfuse/shared";

import { apiKeyFilterColumns } from "@/src/features/apiKeys/apiKeyFilterColumns";
import { fieldRegistryFromColumns } from "@/src/features/search-bar/lib/fields";

/** apiKeySearchRegistry is the search bar's field registry for the API key list */
export const apiKeySearchRegistry = fieldRegistryFromColumns(
  apiKeyFilterColumns,
  {
    id: "apiKeys",
    allowFreeText: true,
    freeTextScopeLabel: "API keys",
    searchPlaceholder: "Search API keys",
    searchExamples: ["terraform", 'permission:"Full access"', "user:ada"],
    filterStateErrors: unsupportedFilterErrors,
  },
);

/** unsupportedFilterErrors names each condition whose shape its column cannot take */
function unsupportedFilterErrors(filters: FilterState): string[] {
  return filters.flatMap((filter) => {
    const column = apiKeyFilterColumns.find(({ id }) => id === filter.column);
    if (!column || column.type === filter.type) return [];
    return [`${column.name} does not support this kind of filter`];
  });
}
