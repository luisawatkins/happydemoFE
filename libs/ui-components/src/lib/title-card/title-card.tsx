import styles from './title-card.module.scss';

/* eslint-disable-next-line */
export interface TitleCardProps {
  title: string;
  subTitle: string;
  buttonText: string;
  onClick: () => void;
  backgroundColor?: any;
  color?: any;
}

export function TitleCard(props: TitleCardProps) {
  const rgbaColor = (color: { r: number; g: number; b: number; a: number }) => {
    return `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a})`;
  };

  return (
    <div style={{ backgroundColor: 'rgba(17, 24, 39, 0.9)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '10px', minHeight: '70vh', color: '#fff' }}>
      <h1 style={{
        backgroundColor: '#717171', padding: '10px', width: '50%', textAlign: 'center', fontSize: '32px'
      }}>
        {props.title}
      </h1>
      <h5 style={{
        backgroundColor: '#717171', padding: '10px', width: '50%', textAlign: 'center', fontSize: '20px'
      }}>
        {props.subTitle}
      </h5>
      <button onClick={props.onClick}
        style={{
          backgroundColor: props.backgroundColor ? rgbaColor(props.backgroundColor) : '#ff6d00', borderColor: props.backgroundColor ? rgbaColor(props.backgroundColor) : '#ff6d00',
          borderRadius: '8px', fontSize: '14px', color: props.color ? rgbaColor(props.color) : '#fff', padding: '10px 20px', width: 'auto'
        }}>
        {props.buttonText}
      </button>
    </div>
  );
}

export default TitleCard;
