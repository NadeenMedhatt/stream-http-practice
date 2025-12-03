var majorityElement = function (nums) {
  const numsArr = nums.sort();
  let majorNum = numsArr[0];
  let count = 1;
  let newCount = 0;
  for (let index = 1; index < numsArr.length; index++) {
    if (numsArr[index] == majorNum) {
      count++;
    } else if (numsArr[index] == numsArr[index - 1]) {
      newCount++;
    } else if (newCount > count) {
      majorNum = numsArr[index - 1];
      count = newCount;
      newCount = 1;
    } else {
      newCount = 1;
    }
  }
  if (newCount > count) {
    majorNum = numsArr[numsArr.length - 1];
  }
  return majorNum;
};
const nums = [1, 2, 4, 4, 3, 3, 3, 2];
// const nums = [1, 1, 2, 3, 2, 3, 4, 4, 3, 3, 3, 2, 2];

console.log(majorityElement(nums));


