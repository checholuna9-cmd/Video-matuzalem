import React from 'react';
import {Composition} from 'remotion';
import {Matusalen} from './Video';
import {audioDurationFrames} from './audio-duration';
export const Root:React.FC=()=> <Composition id="Matusalen" component={Matusalen} durationInFrames={audioDurationFrames} fps={30} width={1080} height={1920}/>;
