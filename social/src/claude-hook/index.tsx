// Own entry so the test never touches src/index.ts (other sessions edit it).
import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {ClaudeGirl} from './ClaudeGirl';

export const TESTS = [
  {id: 'claude-hook-01-bed-cringe', scene: 'bed', reaction: 'cringe', hook: '3 years living in Argentina and I just found this now… like wtf'},
  {id: 'claude-hook-02-car-facepalm', scene: 'car', reaction: 'facepalm', hook: 'I wasted so much time living in Argentina without knowing this… like wtf'},
  {id: 'claude-hook-03-couch-confused', scene: 'couch', reaction: 'confused', hook: '3 years with my Argentinian boyfriend and I just found this now… like wtf'},
];

const Root: React.FC = () => (
  <>
    {TESTS.map(t => (
      <Composition key={t.id} id={t.id} component={ClaudeGirl as any} durationInFrames={120} fps={30} width={1080} height={1920}
        defaultProps={{scene: t.scene, reaction: t.reaction, hook: t.hook}} />
    ))}
  </>
);

registerRoot(Root);
