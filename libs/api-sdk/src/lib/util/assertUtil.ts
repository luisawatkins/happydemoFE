/**
 * @author <Omkar Gaikwad>
 * @description Assert Util functions
 * 
 */

export class AssertUtils {


    public static notNull(object: any, errorMessage: string) {
        if (!object || object === null || object === undefined) {
            throw new Error(errorMessage);
        }
    }

    public static notBlank(text: string, errorMessage: string) {
        if (!text || text.trim().length === 0) {
            throw new Error(errorMessage);
        }
    }

    /**
     * @author <Omkar Gaikwad>
     * @description checks if array is empty
     * @param array {string} - array to be validated
     * @returns boolean - true if array is empty
    */
    public static isEmpty(array: Array<any>): boolean {
        return !array || array.length === 0;
    }

    public static isNotEmptyElement(arrayElement: any): boolean {
        if (typeof arrayElement === 'undefined' || arrayElement === null) {
            return false;
        } else {
            return true;
        }
    }

    public static isValidString(str: String): boolean {
        return str.split(',').indexOf('') === -1 ? true : false;
    }

    public static isNonEmptyString(str: String): boolean {
        return str && str.trim().length > 0;
    }

    public static isNumeric(str: string) {
        if (typeof str !== 'string') {
            return false;
        } // we only process strings!
        return (
            !isNaN(str as any) && // use type coercion to parse the _entirety_ of the string (`parseFloat` alone does not do this)...
            !isNaN(parseFloat(str))
        ); // ...and ensure strings of whitespace fail
    }

}
