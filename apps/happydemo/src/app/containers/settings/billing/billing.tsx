import { Button, Card, Col, Div, H1, H2, H3, H4, H6, Image, P, ToggleSwitch } from '@hd/ui-components';

import styles from './billing.module.scss';

import { Row } from 'react-bootstrap';

/* eslint-disable-next-line */

export interface BillingProps { }

export function Billing(props: BillingProps) {

  return (
    <div className={styles['BillingContainer']}>

      {/* <Div className='d-flex flex-row justify-content-end gap-3 mt-2'>
<div className='d-flex'>
<label htmlFor="Monthly">Monthly</label>
<ToggleSwitch />
<label htmlFor="Yearly">Yearly</label>
</div>
</Div> */}
      <Row className='mt-2'>
        <Col sm='4'>
          <Card className='active'>
            <H4 className={'heading'}>Pro Plan</H4>
            <P>Professional content creators, educators, and businesses requiring advanced recording and editing capabilities.</P>
            <H1 className={'mt-3 mb-3'}>$50.00 <span>per member

              /month</span></H1>
            <Button variant='secondary' className={'mt-3'}>Upgrade</Button>
            <ul>
              <li><Image src='./assets/icons/check.svg' /> Unlimited demos and showcases</li>
              <li><Image src='./assets/icons/check.svg' /> 5 free workspace viewers</li>
              <li><Image src='./assets/icons/check.svg' /> Team collaboration</li>
              <li><Image src='./assets/icons/check.svg' /> Multi-demo showcases</li>
              <li><Image src='./assets/icons/check.svg' /> Custom branding and style</li>
              <li><Image src='./assets/icons/check.svg' /> Blurs and annotations</li>
            </ul>
          </Card>
        </Col>
        <Col sm='4'>
          <Card>
            <H4 className={'heading'}>Basic Plan</H4>
            <P>Individual creators or small businesses with basic recording needs.</P>
            <H1 className={'mt-4 mb-5'}>$9.99 <span>per member

              /month</span></H1>
            <Button variant='primary'>Upgrade</Button>
            <ul>
              <li><Image src='./assets/icons/check.svg' /> Zoom and pan</li>
              <li><Image src='./assets/icons/check.svg' /> Advanced branching</li>
              <li><Image src='./assets/icons/check.svg' /> Custom domains</li>
              <li><Image src='./assets/icons/check.svg' /> Chat Support</li>
              <li><Image src='./assets/icons/check.svg' /> Require email to view</li>
              <li><Image src='./assets/icons/check.svg' /> Require password to view</li>
            </ul>
          </Card>
        </Col>
        <Col sm='4'>
          <Card>
            <H4 className={'heading'}>Enterprise Plan</H4>
            <P>Large enterprises, educational institutions, and organizations with complex recording and collaboration needs..</P>
            <H1 className={'mt-4 mb-4'}>Custom <span>per member

              /month</span></H1>
            <Button variant='primary'>Contact Sales</Button>
            <ul>
              <li><Image src='./assets/icons/check.svg' /> Unlimited demos and showcases</li>
              <li><Image src='./assets/icons/check.svg' /> Unlimited free workspace viewers</li>
              <li><Image src='./assets/icons/check.svg' /> Multiple team workspaces</li>
              <li><Image src='./assets/icons/check.svg' /> Custom billing and pricing</li>
              <li><Image src='./assets/icons/check.svg' /> Dedicated support</li>
              <li><Image src='./assets/icons/check.svg' /> Single sign-on (SSO & SAML)</li>
            </ul>
          </Card>
        </Col>
      </Row>
    </div>

  );

}

export default Billing;

