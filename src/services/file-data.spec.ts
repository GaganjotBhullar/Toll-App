import { TestBed } from '@angular/core/testing';

import { FileData } from './file-data';

describe('FileData', () => {
  let service: FileData;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FileData);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
