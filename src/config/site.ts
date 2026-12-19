import { SiteConfigSchema } from '@/lib/validators/site-config';
import json from './site.json';

// parsed at import: invalid site.json fails the build
const site = SiteConfigSchema.parse(json);

export default site;
