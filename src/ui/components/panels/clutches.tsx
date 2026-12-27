import React, { type ReactNode } from 'react';
import { Trans } from '@lingui/react/macro';
import { Panel, PanelRow, PanelStatRow, PanelTitle, PanelValue } from 'csdm/ui/components/panel';
import { Section } from 'csdm/ui/components/section';
import { roundNumber } from 'csdm/common/math/round-number';
import { WinRate } from 'csdm/ui/components/panels/win-rate';
import type { Clutch } from 'csdm/common/types/clutch';
import { sumBy } from 'csdm/common/math/sum-by';
import { EMPTY_VALUE } from 'csdm/ui/shared/empty-value';

type ClutchProps = {
  title: ReactNode;
  opponentCount: number;
  allClutches: Clutch[];
};

function ClutchPanel({ allClutches, title, opponentCount }: ClutchProps) {
  const clutches =
    opponentCount > 0 ? allClutches.filter((clutch) => clutch.opponentCount === opponentCount) : allClutches;
  const wonCount = clutches.filter((clutch) => clutch.won).length;
  const lostClutches = clutches.filter((clutch) => !clutch.won);
  const lostCount = lostClutches.length;
  const winRate = clutches.length > 0 ? roundNumber((wonCount / clutches.length) * 100, 1) : null;
  const saveClutchCount = lostClutches.filter((clutch) => clutch.hasClutcherSurvived).length;
  const saveRate = lostCount > 0 ? roundNumber((saveClutchCount / lostCount) * 100, 1) : null;
  const killCount = sumBy(clutches, (clutch) => clutch.clutcherKillCount);
  const averageKills = clutches.length > 0 ? roundNumber(killCount / clutches.length, 1) : EMPTY_VALUE;

  return (
    <Panel header={<PanelTitle>{title}</PanelTitle>}>
      <PanelStatRow title={<Trans>Total</Trans>} value={clutches.length} />
      <PanelStatRow title={<Trans>Won</Trans>} value={wonCount} />
      <PanelStatRow title={<Trans>Lost</Trans>} value={lostCount} />
      <PanelRow>
        <p>
          <Trans>Avg kills</Trans>
        </p>
        <PanelValue>{averageKills}</PanelValue>
      </PanelRow>
      <div className="flex flex-col gap-y-px">
        <WinRate value={winRate} color="green" />
        <WinRate title={<Trans>Save rate</Trans>} value={saveRate} color="orange" />
      </div>
    </Panel>
  );
}

type Props = {
  clutches: Clutch[];
};

export function Clutches({ clutches }: Props) {
  return (
    <Section title={<Trans>Clutches</Trans>}>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(152px,1fr))] gap-8">
        <ClutchPanel opponentCount={0} title={<Trans>Overall</Trans>} allClutches={clutches} />
        <ClutchPanel opponentCount={1} title={<Trans>1v1</Trans>} allClutches={clutches} />
        <ClutchPanel opponentCount={2} title={<Trans>1v2</Trans>} allClutches={clutches} />
        <ClutchPanel opponentCount={3} title={<Trans>1v3</Trans>} allClutches={clutches} />
        <ClutchPanel opponentCount={4} title={<Trans>1v4</Trans>} allClutches={clutches} />
        <ClutchPanel opponentCount={5} title={<Trans>1v5</Trans>} allClutches={clutches} />
      </div>
    </Section>
  );
}
