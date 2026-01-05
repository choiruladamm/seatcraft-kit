import {
  RectangularTable as RectangularTableData,
  RoundTable as RoundTableData,
  Table as TableData,
} from '../types/objects';
import { OBJECT_TYPES } from '../utils/constants';
import { RectangularTableObject } from './rectangular-table';
import { RoundTableObject } from './round-table';

/**
 * TableFactory - Factory class to create table objects based on type
 */
export class TableFactory {
  /**
   * Creates a table object instance based on the provided data
   *
   * @param data - Partial table data containing at least the type
   * @returns An instance of RoundTableObject or RectangularTableObject
   * @throws Error if the table type is unknown
   */
  static create(data: Partial<TableData>): RoundTableObject | RectangularTableObject {
    const type = data.type;

    switch (type) {
      case OBJECT_TYPES.ROUND_TABLE:
        return new RoundTableObject(data as Partial<RoundTableData>);

      case OBJECT_TYPES.RECT_TABLE:
        return new RectangularTableObject(data as Partial<RectangularTableData>);

      default:
        throw new Error(`Unknown table type: ${type}`);
    }
  }

  /**
   * Convenience method to create a round table
   */
  static createRound(data: Partial<RoundTableData> = {}): RoundTableObject {
    return new RoundTableObject({
      ...data,
      type: OBJECT_TYPES.ROUND_TABLE,
    });
  }

  /**
   * Convenience method to create a rectangular table
   */
  static createRect(data: Partial<RectangularTableData> = {}): RectangularTableObject {
    return new RectangularTableObject({
      ...data,
      type: OBJECT_TYPES.RECT_TABLE,
    });
  }
}
