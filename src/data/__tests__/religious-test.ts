import { filterByName, getDailyPanchang, listBookings, listFestivals, listVerifiedPriests } from '@/data/religious';

describe('religious data boundary', () => {
  test('does not invent panchang, festivals, priests, or bookings', () => {
    expect(getDailyPanchang()).toEqual({ status: 'unavailable', reason: 'not-integrated' });
    expect(listFestivals()).toEqual([]);
    expect(listVerifiedPriests()).toEqual([]);
    expect(listBookings()).toEqual([]);
  });

  test('filters a caller-supplied list without adding preview priests', () => {
    const fixtures = [{ name: 'Example Priest' }, { name: 'Another' }];
    expect(filterByName(fixtures, 'example')).toEqual([{ name: 'Example Priest' }]);
    expect(filterByName(listVerifiedPriests(), 'example')).toEqual([]);
  });
});
