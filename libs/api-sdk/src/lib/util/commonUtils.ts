/**
 * @author <Omkar Gaikwad>
 * @description Common Util functions
 * 
 */

export class CommonUtils {
  public static initials(letter: string) {
    const arr = letter.split(' ');
    let initialLetters = '';
    if (arr.length > 1) {
      initialLetters = arr[0].charAt(0) + arr[1].charAt(0);
    } else if (arr.length === 1) {
      initialLetters = arr[0].charAt(0) + arr[0].charAt(1);
    }
    return initialLetters.toUpperCase();
  }

  public static formatBytesToText(bytes: number) {
    if (!bytes) {
      return '0 B';
    } else {
      const kval = 1000;
      const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
      const convertValue = Math.floor(Math.log(bytes) / Math.log(kval));
      return (
        parseFloat((bytes / Math.pow(kval, convertValue)).toFixed(2)) +
        '' +
        sizes[convertValue]
      );
    }
  }

  public static MAX_FILE_SIZE = 1073741824;

  public static roundToTwoDecimalPlaces(value: number): string {
    const roundedValue = Math.floor(value * 100) / 100;
    return roundedValue.toFixed(2);
  }

  public static generateRandomColor = (): string => {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
  };

  public static formatNumber(value: any) {
    if (value >= 1000000000) {
      return (value / 1000000000).toFixed(2) + 'B';
    } else if (value >= 1000000) {
      return (value / 1000000).toFixed(1) + 'M';
    } else if (value >= 10000) {
      return (value / 1000).toFixed(1) + 'K';
    } else {
      return value.toString();
    }
  }
}
