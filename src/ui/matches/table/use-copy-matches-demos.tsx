import React from 'react';
import { Plural } from '@lingui/react/macro';
import type { MatchTable } from 'csdm/common/types/match-table';
import { useShowToast } from 'csdm/ui/components/toasts/use-show-toast';

export function useCopyMatchesDemos() {
  const showToast = useShowToast();

  return async (matches: MatchTable[]) => {
    const demosExist = await Promise.all(matches.map((match) => window.csdm.pathExists(match.demoFilePath)));
    const matchesWithDemo = matches.filter((match, index) => demosExist[index]);
    if (matchesWithDemo.length > 0) {
      await window.csdm.copyFilesToClipboard(matchesWithDemo.map((match) => match.demoFilePath));
    }

    const missingDemoCount = matches.length - matchesWithDemo.length;
    if (missingDemoCount > 0) {
      showToast({
        id: 'copy-matches-demos',
        content: (
          <Plural
            value={missingDemoCount}
            one="# demo not copied because its file no longer exists"
            other="# demos not copied because their files no longer exist"
          />
        ),
        type: 'warning',
      });
    }
  };
}
