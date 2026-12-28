import { Metadata as oldMetadata } from '@freik/media-core';

import * as _Covers from './cover.js';
import * as _Cue from './cue.js';
import * as _Decode from './decode.js';
import * as _Encode from './encode.js';
import * as newMetadata from './metadata.js';
import { MetadataType } from './types.js';

const Covers = _Covers;
const Decode = _Decode;
const Encode = _Encode;
const Cue = _Cue;
export { Covers, Decode, Encode, Cue };

export type * from './types.js';

export const Metadata: MetadataType = { ...newMetadata, ...oldMetadata };
