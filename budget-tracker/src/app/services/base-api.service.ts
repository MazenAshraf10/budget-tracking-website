import { HttpClient } from '@angular/common/http';
import { API_URL } from '../api-config';

export class BaseApiService {
  protected readonly baseUrl: string = API_URL;

  constructor(protected http: HttpClient) {}
}
