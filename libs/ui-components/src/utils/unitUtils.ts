export class UnitUtils {

    public static convertPxToRem(pixel: number): string {
        return `${0.0625 * pixel}rem`;
    }

}