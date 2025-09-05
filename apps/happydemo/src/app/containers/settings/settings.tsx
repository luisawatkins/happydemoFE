import {
  Col,
  H3,
  H4,
  Nav,
  Row,
  ViewContainer,
  WrapperContainer,
} from '@hd/ui-components';
import styles from './settings.module.scss';
import { useState } from 'react';
import Profile from './profile/profile';
import Billing from './billing/billing';
import WorkspaceSetting from './workspace-setting/workspace-setting';
import { HistoryTable } from './history/history';
import InviteMembers from './invite-members/invite.spex';
import { FaUser } from 'react-icons/fa6';
import { IoBag } from 'react-icons/io5';
import { FaUsers } from 'react-icons/fa';

/* eslint-disable-next-line */
export interface SettingsProps {}

export function Settings(props: SettingsProps) {
  const [key, setKey] = useState('General');
  const handleNavSelect = (eventKey: string | null) => {
    if (eventKey) {
      setKey(eventKey);
    }
  };
  return (
    <ViewContainer className={styles['settingContainer']}>
      <WrapperContainer>
        <Row>
          <Col sm="12" className="subdiv mt-2 mb-4" id="choose-plan">
            <h2 className="text-xl font-semibold">Account Settings</h2>
            <p className="text-[#676767] text-xs font-normal mb-2">
              Manage your profile information and workspace preferences.
            </p>
          </Col>
        </Row>
        <Nav
          activeKey={key}
          onSelect={handleNavSelect}
          className="!bg-transparent"
        >
          <Nav.Item className="d-block d-sm-flex">
            <Nav.Link eventKey="General" className="mb-2 mb-md-0">
              <span className="d-flex text-sm gap-2">
                <FaUser />
                Profile
              </span>
            </Nav.Link>
            {/* <Nav.Link eventKey="Billing"><span>Payment History</span></Nav.Link> */}
            <Nav.Link eventKey="Workspace-setting" className="mb-2 mb-md-0">
              <span className="d-flex text-sm gap-2">
                <IoBag />
                Workspace Setting
              </span>
            </Nav.Link>
            <Nav.Link eventKey="Invite-members" className="mb-2 mb-md-0">
              <span className="d-flex text-sm gap-2">
                <FaUsers />
                Members
              </span>
            </Nav.Link>
          </Nav.Item>
        </Nav>
      </WrapperContainer>
      <Row>
        <Col sm="12" className="subdiv">
          {key === 'General' && <Profile />}
          {/* {key === 'Billing' && (
            <HistoryTable />
          )} */}
          {key === 'Workspace-setting' && <WorkspaceSetting />}
          {key === 'Invite-members' && <InviteMembers workspaceId={''} />}
        </Col>
      </Row>
    </ViewContainer>
  );
}

export default Settings;
