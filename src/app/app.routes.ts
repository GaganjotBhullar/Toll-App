import { RouterModule, Routes } from '@angular/router';
import { Dashboard } from './dashboard/dashboard';
import { SignIn } from './sign-in/sign-in';
import { NgModule } from '@angular/core';
import { Analysis } from './analysis/analysis';

export const routes: Routes = [
    {path:'',component:SignIn},
    {path:'dashboard',component:Dashboard},
    {path:'analysis',component:Analysis}
    
];
@NgModule({
    imports:[RouterModule.forRoot(routes)],
    exports:[RouterModule]
}) 
export class AppRoutingModule{}