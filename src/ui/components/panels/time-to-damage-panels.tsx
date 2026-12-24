import React, { type ReactNode } from 'react';
import { Trans } from '@lingui/react/macro';
import { Panel, PanelBigValue, PanelTitle, type PanelComparisonProps } from 'csdm/ui/components/panel';
import { TermTooltip } from 'csdm/ui/components/term-tooltip';
import { useFormatTimeToDamage } from 'csdm/ui/hooks/use-format-time-to-damage';

type TimeToDamagePanelProps = {
  title: ReactNode;
  description: ReactNode;
  milliseconds: number | null;
  comparison: PanelComparisonProps | undefined;
};

function TimeToDamagePanel({ title, description, milliseconds, comparison }: TimeToDamagePanelProps) {
  const formatTimeToDamage = useFormatTimeToDamage();

  // The title explains what the stat is and the caption why it's missing, so that each tooltip answers one question.
  return (
    <Panel
      header={
        <>
          <PanelTitle tooltip={<p className="max-w-300">{description}</p>}>{title}</PanelTitle>
          <PanelBigValue
            comparison={comparison}
            caption={
              // Says on the card that the dash is not a value.
              milliseconds === null ? (
                <TermTooltip
                  content={
                    <p className="max-w-300">
                      <Trans>
                        Only available for CS2 demos analyzed with the map geometry, analyze the demos again if they
                        were analyzed with a previous version.
                      </Trans>
                    </p>
                  }
                >
                  <Trans context="Panel label">Not available</Trans>
                </TermTooltip>
              ) : undefined
            }
          >
            {formatTimeToDamage(milliseconds)}
          </PanelBigValue>
        </>
      }
    />
  );
}

type Props = {
  milliseconds: number | null;
  comparison?: PanelComparisonProps;
};

export function AverageTimeToDamagePanel({ milliseconds, comparison }: Props) {
  return (
    <TimeToDamagePanel
      title={<Trans context="Panel title">Avg time to damage</Trans>}
      description={
        <Trans>Average time between the moment the player saw an enemy and the moment they damaged them.</Trans>
      }
      milliseconds={milliseconds}
      comparison={comparison}
    />
  );
}

export function AverageTimeToKillPanel({ milliseconds, comparison }: Props) {
  return (
    <TimeToDamagePanel
      title={<Trans context="Panel title">Avg time to kill</Trans>}
      description={
        <Trans>Average time between the moment the player saw an enemy and the moment they killed them.</Trans>
      }
      milliseconds={milliseconds}
      comparison={comparison}
    />
  );
}
