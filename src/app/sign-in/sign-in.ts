import { Component } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { Dashboard } from '../dashboard/dashboard';

@Component({
  selector: 'app-sign-in',
  imports: [RouterLink,RouterOutlet,Dashboard],
  templateUrl: './sign-in.html',
  styleUrl: './sign-in.css'
})
export class SignIn {
  constructor (private router: Router){}
   goToDashboard(){
    this.router.navigate(['/dashboard']);
   }
}
