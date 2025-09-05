import moment from 'moment-timezone';
/**
 * @author <Omkar Gaikwad>
 * @description Date util functions
 * 
 */
export class DateUtils {
  public static readonly DATETIME_FORMAT_TIMEZONE = 'MMM DD, YYYY HH:mm z';

  public static readonly FORMAT_DATETIME_AM_PM = 'MM/DD/YYYY h:mm a z';

  public static readonly FORMAT_DATE = 'YYYY-MM-DD';

  public static readonly FORMAT_DATE_MONTH = 'DD-MMM-YYYY';

  public static readonly DEFAULT_TIMEZONE = 'America/Detroit';

  public static getCurrentTimeInMillis(): number {
    const timeInMillis = new Date().getTime();
    return timeInMillis;
  }

  public static getCurrentUTCTimeInMillis(): number {
    const timeInMillis = Date.parse(new Date().toUTCString());
    return timeInMillis;
  }

  public static getCurrentDate(): Date {
    return new Date();
  }

  public static getHours(dateinMillis: any): any {
    const diff = moment.duration(dateinMillis);
    return diff.asHours();
  }

  public static formatDate = (timestamp: number | string): string => {
    if (!timestamp) return '-';

    const date = new Date(Number(timestamp));
    if (isNaN(date.getTime())) return '-'; // Invalid date

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = date.getDate().toString().padStart(2, '0');
    const month = months[date.getMonth()];
    const year = date.getFullYear();

    return `${day} ${month} ${year}`;
  };

  public static parse(date: any, timeZone?: string): Date {
    if (!timeZone) {
      timeZone = moment.tz.guess();
    }
    const formattedDate = moment.tz(date, timeZone).toDate();
    return formattedDate;
  }

  public static convertToUTCInMillis(dateTime: any, timeZone?: string): number {
    timeZone = timeZone ? timeZone : moment.tz.guess();
    const datetimeWithTimezone = moment.tz(dateTime, timeZone).utc().toDate();
    return datetimeWithTimezone.getTime();
  }

  public static convertMinutesToMillis(minutes: number): number {
    return minutes ? Math.floor(minutes * 60 * 1000) : 0;
  }

  public static convertMinutesToSeconds(minutes: number): number {
    return minutes ? Math.floor(minutes * 60) : 0;
  }

  public static convertHoursToMillis(hours: number): number {
    return hours ? Math.floor(hours * 60 * 60 * 1000) : 0;
  }

  public static convertSecondsToMillis(seconds: number): number {
    return seconds ? Math.floor(seconds * 1000) : 0;
  }

  public static convertMillisToMinutes(millis: number): number {
    return millis ? Math.floor(millis / 60000) : 0;
  }

  public static convertMillisToHours(millis: number): number {
    const minutes = this.convertMillisToMinutes(millis);
    return minutes ? Math.floor(minutes / 60) : 0;
  }

  public static convertHoursToDays(hours: number): number {
    return hours ? Math.floor(hours / 24) : 0;
  }

  public static validateDate(date: string): boolean {
    return moment(date, 'YYYY-MM-DD', true).isValid();
  }

  public static validateTime(time: any): boolean {
    return moment(time, 'HH:mm:ss', true).isValid();
  }

  public static beforeMonths(months: number, time?: any): number {
    return moment(time ? time : this.getCurrentUTCTimeInMillis())
      .subtract(months, 'months')
      .utc()
      .toDate()
      .getTime();
  }

  public static getActiveDuration(startDateInMillis: number, endDateInMillis: number, timeZone: string): string {
    const startDate = DateUtils.parse(startDateInMillis, timeZone);
    const endDate = DateUtils.parse(endDateInMillis, timeZone);

    const diffInMilliseconds = Math.abs(endDate.getTime() - startDate.getTime());
    const hours = Math.floor(diffInMilliseconds / (1000 * 60 * 60));
    const minutes = Math.floor((diffInMilliseconds / (1000 * 60)) % 60);
    if (hours > 0 && hours < 24) {
      return `${hours} Hours`;
    } else if (hours > 24) {
      return `${Math.round(hours / 24)} Days`;
    } else {
      return `${minutes} Mins`;
    }
  }
}
