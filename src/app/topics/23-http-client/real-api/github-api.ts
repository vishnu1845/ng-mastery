import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';

// WHAT GITHUB SENDS: only the fields we use, named the way the API names them
interface GithubUser {
  login: string;
  name: string | null;
  public_repos: number;
  followers: number;
  created_at: string;
  html_url: string;
  avatar_url: string;
}

// WHAT THE APP USES: our names, our types
export interface Profile {
  login: string;
  name: string;
  repos: number;
  followers: number;
  joined: number;
  url: string;
  avatar: string;
}

export interface ProfileResult {
  profile: Profile;
  /** Requests left this hour, from the x-ratelimit-remaining header. */
  remaining: string | null;
}

/** A real public API: GitHub's REST API allows CORS from any origin, no key needed. */
@Service()
export class GithubApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://api.github.com';

  user(login: string): Observable<ProfileResult> {
    return this.http
      .get<GithubUser>(`${this.baseUrl}/users/${encodeURIComponent(login)}`, {
        observe: 'response',
      })
      .pipe(
        map((response) => ({
          profile: toProfile(response.body!),
          remaining: response.headers.get('x-ratelimit-remaining'),
        })),
      );
  }
}

// MAP ONCE, at the edge: the rest of the app never sees snake_case
function toProfile(user: GithubUser): Profile {
  return {
    login: user.login,
    name: user.name ?? user.login,
    repos: user.public_repos,
    followers: user.followers,
    joined: new Date(user.created_at).getFullYear(),
    url: user.html_url,
    avatar: user.avatar_url,
  };
}
