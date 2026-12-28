// Module:
// media/encode
// Provides wav file to compressed audio file tools
// Everything is synchronous currently

import { Attributes, SimpleMetadata } from '@freik/media-core';
import { SpawnRes, SpawnResSync } from '@freik/spawn';
import {
  hasField,
  hasStrField,
  isNumberOrString,
  isObject,
  isString,
} from '@freik/typechk';

import type { Encoder, EncoderAsync } from './types.js';

function prefixObj(str: string, obj: { [key: string]: string }): string[] {
  const res: string[] = [];
  for (const elem of Object.keys(obj)) {
    res.push(str + elem);
    if (obj[elem] !== null) {
      res.push(obj[elem]);
    }
  }
  return res;
}

function makeM4aArgs(
  wavFile: string,
  outputFilename: string,
  options?: Attributes,
  attrs?: Attributes | SimpleMetadata,
  cover?: string,
): string[] {
  const args: string[] = ['-o', outputFilename];
  if (options) {
    args.push(...prefixObj('-', options));
  }
  if (attrs) {
    args.push(...prefixObj('--', attrs as Attributes));
  }
  if (cover) {
    args.push('--cover-art', cover);
  }
  args.push(wavFile);
  return args;
}

const M4a: Encoder = (
  wavFile,
  outputFilename,
  options,
  attrs,
  cover?: string,
) => {
  const args = makeM4aArgs(wavFile, outputFilename, options, attrs, cover);
  console.log('M4a args:', args);
  return SpawnResSync('faac', args);
};

const M4aAsync: EncoderAsync = async (
  wavFile,
  outputFilename,
  options,
  attrs,
  cover?: string,
) => {
  const args = makeM4aArgs(wavFile, outputFilename, options, attrs, cover);
  return await SpawnRes('faac', args);
};

// How to add cover images to the .m4a file:
// https://stackoverflow.com/questions/17798709/ffmpeg-how-to-embed-cover-art-image-to-m4a
const makeFfmpegArgs = (
  inputFile: string,
  outputFilename: string,
  options?: Attributes,
  attrs?: Attributes | SimpleMetadata,
  coverImage?: string,
): string[] => {
  // plus '-c:a', 'aac', '-cutoff', '16000'  in some world
  const maybeCoverArg = isString(coverImage)
    ? [
        '-i',
        coverImage,
        '-map',
        '0:a:0',
        '-map',
        '1:v:0',
        '-vf',
        'scale=600:600:force_original_aspect_ratio=decrease',
        '-c:v',
        'mjpeg',
        '-q:v',
        '4',
        '-disposition:v:0',
        'attached_pic',
      ]
    : ['-map', '0:a:0'];
  const args: string[] = [
    '-i',
    inputFile,
    ...maybeCoverArg,
    ...(options ? prefixObj('-', options) : []),
  ];
  if (attrs) {
    for (const elem in attrs) {
      if (hasStrField(attrs, elem)) {
        const data: string = (attrs as any)[elem];
        args.push('-metadata');
        args.push(elem + '=' + data);
      }
    }
  }
  args.push(outputFilename);
  return args;
};

const Ffmpeg: Encoder = (
  inputFile,
  outputFilename,
  options,
  attrs,
  coverImage,
) => {
  const args = makeFfmpegArgs(
    inputFile,
    outputFilename,
    options,
    attrs,
    coverImage,
  );
  return SpawnResSync('ffmpeg', args);
};

const FfmpegAsync: EncoderAsync = async (
  inputFile,
  outputFilename,
  options,
  attrs,
  coverImage,
) => {
  const args = makeFfmpegArgs(
    inputFile,
    outputFilename,
    options,
    attrs,
    coverImage,
  );
  return await SpawnRes('ffmpeg', args);
};

const makeFlacArgs = (
  wavFile: string,
  outputFilename: string,
  options?: Attributes,
  attrs?: Attributes | SimpleMetadata,
): string[] => {
  let args: string[] = [
    '--best',
    '-m',
    '-r',
    '8',
    '-e',
    '-p',
    '-o',
    outputFilename,
  ];
  if (options) {
    args = args.concat(prefixObj('-', options));
  }
  if (attrs) {
    if (hasField(attrs, 'compilation')) {
      // There's no compilation tag that I know of.
      delete attrs.compilation;
    }
    const att: Attributes = attrs;
    if (
      isObject(att) &&
      hasField(att, 'track') &&
      isNumberOrString(att.track)
    ) {
      const trnum = att.track;
      delete att.track;
      att.tracknumber = trnum.toString();
    }
    const attrArray = prefixObj('--tag=', att);
    for (let i = 0; i < attrArray.length; i += 2) {
      args.push(attrArray[i] + '=' + attrArray[i + 1]);
    }
  }
  args.push(wavFile);
  return args;
};

const Flac: Encoder = (wavFile, outputFilename, options, attrs) => {
  const args = makeFlacArgs(wavFile, outputFilename, options, attrs);
  return SpawnResSync('flac', args);
};

const FlacAsync: EncoderAsync = async (
  wavFile,
  outputFilename,
  options,
  attrs,
) => {
  const args = makeFlacArgs(wavFile, outputFilename, options, attrs);
  return await SpawnRes('flac', args);
};

export {
  M4a as Aac,
  M4a,
  Flac,
  Ffmpeg,
  M4aAsync,
  M4aAsync as AacAsync,
  FlacAsync,
  FfmpegAsync,
};
