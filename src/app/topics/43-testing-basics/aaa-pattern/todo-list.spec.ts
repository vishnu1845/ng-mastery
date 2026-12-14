import { TodoList } from './todo-list';

describe('TodoList', () => {
  let list: TodoList;

  // a fresh list for every test: no test sees another test's todos
  beforeEach(() => {
    list = new TodoList();
  });

  it('counts a completed todo as done', () => {
    // Arrange
    list.add('Train with Kakashi');
    list.add('Eat ramen');

    // Act
    list.complete('Eat ramen');

    // Assert
    expect(list.open()).toBe(1);
  });

  it('trims the title', () => {
    list.add('  Find Sasuke  ');

    expect(list.titles()).toEqual(['Find Sasuke']);
  });

  it('refuses an empty title', () => {
    expect(() => list.add('   ')).toThrow('A todo needs a title');
  });
});
