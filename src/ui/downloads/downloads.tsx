import React from 'react';
import { Outlet } from 'react-router';
import { RoutePath } from 'csdm/ui/routes-paths';
import { TabLink } from 'csdm/ui/components/tabs/tab-link';
import { TabLinks } from 'csdm/ui/components/tabs/tab-links';
import { PendingDownloadsLink } from './pending-downloads-link';

export function Downloads() {
  return (
    <>
      <TabLinks>
        <TabLink url={RoutePath.Downloads}>Valve</TabLink>
        <TabLink url={`${RoutePath.Downloads}/${RoutePath.DownloadsFaceit}`}>FACEIT</TabLink>
        <TabLink url={`${RoutePath.Downloads}/${RoutePath.DownloadsRenown}`}>Renown</TabLink>
        <TabLink url={`${RoutePath.Downloads}/${RoutePath.Downloads5EPlay}`}>5EPlay</TabLink>
        <PendingDownloadsLink />
      </TabLinks>
      <Outlet />
    </>
  );
}
