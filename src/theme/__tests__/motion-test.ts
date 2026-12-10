import { motion } from '@/theme';

describe('launch intro', () => {
  it('stays inside the 3 to 4 second brief', () => {
    expect(motion.launch).toBeGreaterThanOrEqual(3000);
    expect(motion.launch).toBeLessThanOrEqual(4000);
  });
});
