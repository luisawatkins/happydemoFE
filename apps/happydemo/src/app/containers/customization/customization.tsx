import { useState } from 'react';
import styles from './customization.module.scss';
import {
  Col,
  Nav,
  Row,
  ViewContainer,
  WrapperContainer,
} from '@hd/ui-components';
import Branding from './branding/branding';
import Custom from './custom/custom';
import Happydemo from './happydemo/happydemo';
import { MdBrandingWatermark } from 'react-icons/md';
import { MdOutlineSettingsApplications } from 'react-icons/md';
import { GrDomain } from 'react-icons/gr';

/* eslint-disable-next-line */
export interface CustomizationProps {}

export function Customization(props: CustomizationProps) {
  const [key, setKey] = useState('Branding');
  const handleNavSelect = (eventKey: string | null) => {
    if (eventKey) {
      setKey(eventKey);
    }
  };
  return (
    <ViewContainer className={styles['settingContainer']}>
      <style>{`
        .main_body {
          background: #f9f9f9 !important;
        }
          .nav
          {
          background: #f9f9f9 !important;
          border-bottom: transparent !important
          }
          .wrapper-container
          {
          background-color: #f9fafb !important
          }
           .nav-item .nav-link.active {
   color: #FF6D00 !important;
   }
   .nav-item .nav-link::after {
   border-radius: 0.25rem 0.25rem !important;
             }
`}</style>
      <WrapperContainer>
        <div className={`${styles['members-header']} mt-2 mb-4`}>
          <div className={styles['header-content']}>
            <h2 className="text-xl font-semibold text-gray-900 mb-0">
              Customization
            </h2>
            <p className="text-[#676767] text-xs font-normal mb-4">
              Customize the Experience. Reflect Your Identity.
            </p>
          </div>
        </div>

        <Nav activeKey={key} onSelect={handleNavSelect}>
          <Nav.Item>
            <Nav.Link eventKey="Branding">
              <span className="d-flex text-sm gap-2">
                <MdBrandingWatermark /> Branding
              </span>
            </Nav.Link>
            <Nav.Link eventKey="Happydemo">
              <span className="d-flex text-sm gap-2">
                <MdOutlineSettingsApplications /> Hotspot Setting
              </span>
            </Nav.Link>
            <Nav.Link eventKey="Custom Domain" className="disable-link">
              <span className="d-flex text-sm gap-2 pointer-events-none user-select-none opacity-30">
                <GrDomain /> Custom Domain <span
                  className="rounded-[20px] text-[10px] font-normal px-2 text-white 
 bg-gradient-to-r from-[#FF6D00] to-[#7B2CBF] badge bg-primary"
                >
                  Upcoming
                </span>
              </span>
            </Nav.Link>
          </Nav.Item>
        </Nav>
      </WrapperContainer>
      <Row>
        <Col sm="12" className="subdiv">
          {key === 'Branding' && <Branding />}
          {key === 'Happydemo' && <Happydemo />}
          {key === 'Custom Domain' && <Custom />}
        </Col>
      </Row>
    </ViewContainer>
  );
}

export default Customization;
