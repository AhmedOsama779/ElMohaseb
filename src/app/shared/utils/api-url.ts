import { environment } from '../../../environments/environment';

// The API sends picture links with its own address in front (for example http://mohaseb-api.runasp.net/api/...,
// or even http://localhost:5148/api/... from a developer's computer). This keeps only the part after "/api"
// and puts it behind the address the site really uses, so the picture loads for every visitor.
export function rebaseApiUrl(url: string): string {
  const match = /^https?:\/\/[^/]+\/api(\/.*)$/i.exec(url.trim());
  return match ? `${environment.mainApiUrl}${match[1]}` : url;
}
