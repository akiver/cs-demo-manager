import React from 'react';
import type { MatchTable } from 'csdm/common/types/match-table';
import { useDispatch } from 'csdm/ui/store/use-dispatch';
import { useMatchesColumns } from 'csdm/ui/components/matches/use-matches-columns';
import { TableName } from 'csdm/node/settings/table/table-name';
import { MatchCommentWidget } from 'csdm/ui/components/matches/match-comment-widget';
import { selectedMatchesChanged } from '../team-actions';
import { useSelectedMatchChecksums } from './use-selected-match-checksums';
import { useContextMenu } from 'csdm/ui/components/context-menu/use-context-menu';
import { TeamMatchContextMenu } from './team-match-context-menu';
import { useNavigateToMatch } from 'csdm/ui/hooks/use-navigate-to-match';
import type { TableInstance } from 'csdm/ui/components/table/table-types';
import { useTable } from 'csdm/ui/components/table/use-table';
import { Table } from 'csdm/ui/components/table/table';
import { useTableCommentWidgetVisibility } from 'csdm/ui/components/table/use-table-comment-widget-visibility';
import { isShortcutEvent } from 'csdm/ui/keyboard/keyboard-shortcut';
import { useTeam } from '../use-team';
import { useDialog } from 'csdm/ui/components/dialogs/use-dialog';
import { TeamDeleteMatchesDialog } from './team-delete-matches-dialog';
import { RenameMatchDialog } from 'csdm/ui/matches/dialogs/rename-match-dialog';
import { MatchesTagsDialog } from 'csdm/ui/matches/dialogs/tags-dialog';
import { MatchesFocusContext } from 'csdm/ui/components/matches/matches-focus-context';
import type { MatchesFocus } from 'csdm/ui/components/matches/matches-focus';

function getRowId(match: MatchTable) {
  return match.checksum;
}

export function TeamMatchesTable() {
  const { matches, name } = useTeam();
  const dispatch = useDispatch();
  const navigateToMatch = useNavigateToMatch();
  const selectedChecksums = useSelectedMatchChecksums();
  const focus: MatchesFocus = { type: 'team', teamName: name };
  const columns = useMatchesColumns(focus);
  const { showDialog } = useDialog();
  const { showContextMenu } = useContextMenu();
  const {
    isWidgetVisible,
    onKeyDown: onKeyDownCommentWidget,
    showWidget,
    hideWidget,
  } = useTableCommentWidgetVisibility();

  const handleNavigateToMatch = async (match: MatchTable) => {
    await navigateToMatch(match.checksum, {
      state: {
        siblingChecksums: table.getRowIds(),
      },
    });
  };

  const onSelectionChanged = (table: TableInstance<MatchTable>) => {
    const selectedChecksums = table.getSelectedRowIds();
    dispatch(selectedMatchesChanged({ selectedChecksums }));
  };

  const onContextMenu = (event: MouseEvent, table: TableInstance<MatchTable>) => {
    showContextMenu(
      event,
      <TeamMatchContextMenu
        onCommentClick={showWidget}
        selectedMatches={table.getSelectedRows()}
        matchChecksums={table.getRowIds()}
      />,
    );
  };

  const onKeyDown = (event: KeyboardEvent, table: TableInstance<MatchTable>) => {
    switch (true) {
      case isShortcutEvent(event, 'delete'): {
        const checksums = table.getSelectedRows().map((match) => match.checksum);
        showDialog(<TeamDeleteMatchesDialog checksums={checksums} />);
        break;
      }
      case isShortcutEvent(event, 'rename'):
        showDialog(<RenameMatchDialog matches={table.getSelectedRows()} />);
        break;
      case isShortcutEvent(event, 'editTags'):
        showDialog(<MatchesTagsDialog matches={table.getSelectedRows()} />);
        break;
      default:
        onKeyDownCommentWidget(event);
    }
  };

  const table = useTable({
    columns,
    data: matches,
    rowSelection: 'multiple',
    selectedRowIds: selectedChecksums,
    persistStateKey: TableName.Matches,
    getRowId,
    onContextMenu,
    onSelectionChanged,
    onRowDoubleClick: handleNavigateToMatch,
    onSelectWithKeyboard: handleNavigateToMatch,
    onKeyDown,
  });

  return (
    <>
      <MatchesFocusContext value={focus}>
        <Table<MatchTable> table={table} />
      </MatchesFocusContext>
      {isWidgetVisible && <MatchCommentWidget onClose={hideWidget} matches={table.getSelectedRows()} />}
    </>
  );
}
