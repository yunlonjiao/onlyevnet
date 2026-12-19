/* One Studio entrypoint: every template (01-04) runs on the shared IP ONLY core editor. */
import {applyStudioVersion} from '/studio/version.js';
applyStudioVersion();
await import('/studio/app.js');
