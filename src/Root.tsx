import React from 'react';
import {Composition} from 'remotion';
import {Matusalen} from './Video';
import {Valientes} from './Valientes';
import {audioDurationFrames} from './audio-duration';
import {valientesAudioFrames} from './valientes-audio-duration';
export const Root:React.FC=()=> <>
 <Composition id="Matusalen" component={Matusalen} durationInFrames={audioDurationFrames} fps={30} width={1080} height={1920}/>
 <Composition id="Valientes" component={Valientes} durationInFrames={valientesAudioFrames} fps={30} width={1080} height={1920}/>
</>;
