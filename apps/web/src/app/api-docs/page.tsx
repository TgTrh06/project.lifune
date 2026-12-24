import { loadOpenApiDocument } from '@/lib/docs-loader';
import { ApiExplorer } from '@/components/api-docs/api-explorer';

export const dynamic = 'force-dynamic';

export default function ApiDocsPage() {
  const spec = loadOpenApiDocument();
  return <ApiExplorer spec={spec} />;
}
